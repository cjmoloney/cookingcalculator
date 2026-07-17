import { callClaude, normalizeSteps } from "../../../lib/ai";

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

  let parsed;
  try {
    parsed = await callClaude({ system: SYSTEM_PROMPT, userContent: `Dish: ${query}`, maxTokens: 600 });
  } catch (err) {
    return Response.json({ error: err.message || "AI request failed" }, { status: err.status || 502 });
  }

  const steps = normalizeSteps(parsed?.steps);
  if (steps.length === 0) {
    return Response.json({ error: "AI returned no usable steps" }, { status: 502 });
  }

  return Response.json({ steps });
}
