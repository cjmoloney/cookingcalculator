// Pulls recipe content out of a fetched HTML page: first tries structured
// schema.org/Recipe data (JSON-LD, which most recipe sites embed for SEO),
// then falls back to crude plain-text extraction if that's not there.

function parseISODuration(iso) {
  if (!iso || typeof iso !== "string") return null;
  const m = iso.match(/^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?$/i);
  if (!m) return null;
  const days = parseInt(m[1] || 0, 10);
  const hours = parseInt(m[2] || 0, 10);
  const mins = parseInt(m[3] || 0, 10);
  const total = days * 24 * 60 + hours * 60 + mins;
  return total > 0 ? total : null;
}

function flattenInstructions(instructions) {
  if (!instructions) return [];
  if (typeof instructions === "string") {
    return instructions
      .split(/\n+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  if (Array.isArray(instructions)) {
    let out = [];
    instructions.forEach((item) => {
      if (typeof item === "string") {
        out.push(item.trim());
      } else if (item && typeof item === "object") {
        if (item["@type"] === "HowToSection" && Array.isArray(item.itemListElement)) {
          out = out.concat(flattenInstructions(item.itemListElement));
        } else if (item.text) {
          out.push(String(item.text).trim());
        } else if (item.name) {
          out.push(String(item.name).trim());
        }
      }
    });
    return out.filter(Boolean);
  }
  return [];
}

function findRecipeObject(node) {
  if (!node || typeof node !== "object") return null;
  if (Array.isArray(node)) {
    for (const item of node) {
      const found = findRecipeObject(item);
      if (found) return found;
    }
    return null;
  }
  const type = node["@type"];
  const isRecipe = type === "Recipe" || (Array.isArray(type) && type.includes("Recipe"));
  if (isRecipe) return node;
  if (node["@graph"]) return findRecipeObject(node["@graph"]);
  return null;
}

export function extractRecipeFromHtml(html) {
  const scriptRegex = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = scriptRegex.exec(html)) !== null) {
    try {
      const json = JSON.parse(match[1].trim());
      const recipe = findRecipeObject(json);
      if (recipe) {
        const ingredients = Array.isArray(recipe.recipeIngredient)
          ? recipe.recipeIngredient
          : recipe.recipeIngredient
          ? [recipe.recipeIngredient]
          : [];
        const instructions = flattenInstructions(recipe.recipeInstructions);
        return {
          structured: true,
          name: typeof recipe.name === "string" ? recipe.name : null,
          ingredients,
          instructions,
          prepTimeMin: parseISODuration(recipe.prepTime),
          cookTimeMin: parseISODuration(recipe.cookTime),
          totalTimeMin: parseISODuration(recipe.totalTime)
        };
      }
    } catch {
      // malformed JSON-LD block; keep scanning the rest of the page
    }
  }
  return { structured: false };
}

export function stripHtmlToText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<(br|\/p|\/div|\/li|\/tr|\/h[1-6])\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/gi, '"')
    .replace(/[ \t]+/g, " ")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .join("\n")
    .trim();
}

export function extractTitle(html) {
  const m = html.match(/<title[^>]*>([^<]*)<\/title>/i);
  return m ? m[1].trim() : null;
}

export function buildRecipeSummaryText(recipe) {
  const lines = [];
  if (recipe.name) lines.push(`Recipe name: ${recipe.name}`);
  if (recipe.prepTimeMin) lines.push(`Prep time: ${recipe.prepTimeMin} min`);
  if (recipe.cookTimeMin) lines.push(`Cook time: ${recipe.cookTimeMin} min`);
  if (recipe.totalTimeMin) lines.push(`Total time: ${recipe.totalTimeMin} min`);
  if (recipe.ingredients?.length) {
    lines.push("", "Ingredients:");
    recipe.ingredients.forEach((i) => lines.push(`- ${i}`));
  }
  if (recipe.instructions?.length) {
    lines.push("", "Instructions:");
    recipe.instructions.forEach((s, i) => lines.push(`${i + 1}. ${s}`));
  }
  return lines.join("\n");
}
