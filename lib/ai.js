// Shared helper for calling the Anthropic API from server-side route handlers.
// Keeps the API key on the server and gives both /api/parse-dish and
// /api/parse-url a single place to call Claude and get back parsed JSON.

export async function callClaude({ system, userContent, maxTokens = 600, temperature = 0.2 }) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    const err = new Error(
      "AI isn't configured yet. Add ANTHROPIC_API_KEY in your Vercel project settings (or .env.local for local dev)."
    );
    err.status = 500;
    throw err;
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
        max_tokens: maxTokens,
        temperature,
        system,
        messages: [{ role: "user", content: userContent }]
      })
    });
  } catch (err) {
    console.error("Anthropic fetch failed", err);
    const e = new Error("Couldn't reach the AI service");
    e.status = 502;
    throw e;
  }

  if (!resp.ok) {
    const errText = await resp.text().catch(() => "");
    console.error("Anthropic API error", resp.status, errText);
    const e = new Error("AI request failed");
    e.status = 502;
    throw e;
  }

  const data = await resp.json();
  const textBlock = Array.isArray(data.content) ? data.content.find((b) => b.type === "text") : null;
  const raw = textBlock ? textBlock.text : "";

  try {
    const cleaned = raw.trim().replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```$/i, "");
    return JSON.parse(cleaned);
  } catch (err) {
    console.error("Failed to parse AI response as JSON", raw);
    const e = new Error("Could not parse AI response");
    e.status = 502;
    throw e;
  }
}

export function normalizeSteps(rawSteps) {
  const steps = Array.isArray(rawSteps)
    ? rawSteps
        .filter((s) => s && typeof s.label === "string" && typeof s.offsetMinutes === "number" && s.offsetMinutes >= 0)
        .map((s) => ({ label: s.label.trim(), offsetMinutes: Math.round(s.offsetMinutes) }))
    : [];
  steps.sort((a, b) => b.offsetMinutes - a.offsetMinutes);
  return steps;
}
