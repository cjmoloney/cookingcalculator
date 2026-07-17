// Server-side route: takes a free-text dish description and asks Claude
// to break it into a cooking timeline. Runs only on the server, so the
// ANTHROPIC_API_KEY never reaches the browser.

const SYSTEM_PROMPT = `You are a cooking timeline assistant. Given a short dish description, break it down into the key preparation and cooking steps needed to have it ready to serve, each with how many minutes before serving that step should happen.

Rules:
- Include prep, marinating/resting, cooking, and a final "Serve" step at offsetMinutes 0.
- Keep step labels short and concrete (e.g. "Preheat oven to 200°C", "Marinate lamb").
- Use realistic home-cooking timings.
- Return between 3 and 8 steps.
- Respond with ONLY valid JSON, no markdown fences, no commentary, in exactly this shape:
{"steps":[{"label":"string","offsetMinutes":number}]}`;

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }

  const query = typeof body?.query === "string" ? body.query.trim() : "";
  if (!query) {
    return Response.json({ error: "Missing dish description" }, { status: 400 });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: "AI isn't configured yet. Add ANTHROPIC_API_KEY in your Vercel project settings (or .env.local for local dev)." },
      { status: 500 }
    );
  }

  let resp;
  try {
    resp = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 600,
        temperature: 0.2,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: `Dish: ${query}` }]
      })
    });
  } catch (err) {
    console.error("Anthropic fetch failed", err);
    return Response.json({ error: "Couldn't reach the AI service" }, { status: 502 });
  }

  if (!resp.ok) {
    const errText = await resp.text().catch(() => "");
    console.error("Anthropic API error", resp.status, errText);
    return Response.json({ error: "AI request failed" }, { status: 502 });
  }

  const data = await resp.json();
  const textBlock = Array.isArray(data.content) ? data.content.find((b) => b.type === "text") : null;
  const raw = textBlock ? textBlock.text : "";

  let parsed;
  try {
    const cleaned = raw.trim().replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```$/i, "");
    parsed = JSON.parse(cleaned);
  } catch (err) {
    console.error("Failed to parse AI response as JSON", raw);
    return Response.json({ error: "Could not parse AI response" }, { status: 502 });
  }

  const steps = Array.isArray(parsed?.steps)
    ? parsed.steps
        .filter((s) => s && typeof s.label === "string" && typeof s.offsetMinutes === "number" && s.offsetMinutes >= 0)
        .map((s) => ({ label: s.label.trim(), offsetMinutes: Math.round(s.offsetMinutes) }))
    : [];

  if (steps.length === 0) {
    return Response.json({ error: "AI returned no usable steps" }, { status: 502 });
  }

  steps.sort((a, b) => b.offsetMinutes - a.offsetMinutes);

  return Response.json({ steps });
}
