import { callClaude, normalizeSteps } from "../../../lib/ai";
import { extractRecipeFromHtml, stripHtmlToText, extractTitle, buildRecipeSummaryText } from "../../../lib/recipe-extract";

const SYSTEM_PROMPT = `You are a cooking timeline assistant. You'll be given content extracted from a recipe webpage: ideally structured ingredients, instructions and timings, or otherwise raw page text.

Identify the dish and produce the key steps needed to have it ready to serve, each with how many minutes before serving that step should start.

Rules:
- Base the steps on the actual instructions and timings given rather than inventing generic ones, whenever they're available.
- Include prep, marinating/resting, cooking, and a final "Serve" step at offsetMinutes 0.
- Keep step labels short and concrete (e.g. "Blend tahini sauce", "Roast pumpkin (40 min)").
- Return between 3 and 10 steps.
- Also return a short, clean dish name (no marketing language, no site name).
- If the given content doesn't look like a recipe at all, still make a best-effort guess from whatever is there.
- Respond with ONLY valid JSON, no markdown fences, no commentary, in exactly this shape:
{"name":"string","steps":[{"label":"string","offsetMinutes":number}]}`;

const MAX_FALLBACK_TEXT_LENGTH = 6000;
const FETCH_TIMEOUT_MS = 8000;

function isSafeUrl(urlStr) {
  let u;
  try {
    u = new URL(urlStr);
  } catch {
    return false;
  }
  if (!["http:", "https:"].includes(u.protocol)) return false;
  const host = u.hostname.toLowerCase();
  if (["localhost", "127.0.0.1", "0.0.0.0", "::1"].includes(host)) return false;
  if (/^10\.|^192\.168\.|^172\.(1[6-9]|2\d|3[01])\.|^169\.254\./.test(host)) return false;
  return true;
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }

  const url = typeof body?.url === "string" ? body.url.trim() : "";
  if (!url) return Response.json({ error: "Missing URL" }, { status: 400 });
  if (!isSafeUrl(url)) return Response.json({ error: "That URL isn't allowed" }, { status: 400 });

  let html;
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    const pageResp = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; DinnerCountdownBot/1.0; recipe timing helper)"
      },
      redirect: "follow",
      signal: controller.signal
    });
    clearTimeout(timeout);
    if (!pageResp.ok) {
      return Response.json({ error: `Couldn't fetch that page (status ${pageResp.status})` }, { status: 502 });
    }
    html = await pageResp.text();
  } catch (err) {
    console.error("Failed to fetch recipe URL", err);
    return Response.json({ error: "Couldn't fetch that page" }, { status: 502 });
  }

  const recipe = extractRecipeFromHtml(html);
  let userContent;
  let fallbackName;

  if (recipe.structured && (recipe.instructions.length || recipe.ingredients.length)) {
    userContent = buildRecipeSummaryText(recipe);
    fallbackName = recipe.name;
  } else {
    const title = extractTitle(html);
    const text = stripHtmlToText(html).slice(0, MAX_FALLBACK_TEXT_LENGTH);
    userContent = `Recipe URL: ${url}\nPage title: ${title || "unknown"}\n\nExtracted page text (may include site navigation/boilerplate — ignore anything that isn't part of the recipe itself):\n${text}`;
    fallbackName = title;
  }

  let parsed;
  try {
    parsed = await callClaude({ system: SYSTEM_PROMPT, userContent, maxTokens: 800 });
  } catch (err) {
    return Response.json({ error: err.message || "AI request failed" }, { status: err.status || 502 });
  }

  const steps = normalizeSteps(parsed?.steps);
  if (steps.length === 0) {
    return Response.json({ error: "Couldn't work out timing steps from that page" }, { status: 502 });
  }

  let name = (typeof parsed?.name === "string" && parsed.name.trim()) || fallbackName;
  if (!name) {
    try {
      name = new URL(url).hostname.replace(/^www\./, "");
    } catch {
      name = "Recipe from link";
    }
  }

  return Response.json({ name, steps, sourceUrl: url });
}
