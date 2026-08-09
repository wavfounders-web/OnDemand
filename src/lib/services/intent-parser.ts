/**
 * Rule-based keyword matching — no LLM is wired up in this app. This gives a
 * best-effort category guess from free text ("my AC stopped cooling" -> "AC &
 * Refrigeration"); callers must always let the user confirm/correct the guess
 * rather than book against it silently, since a keyword match can misfire.
 */

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  Plumbing: ["leak", "pipe", "faucet", "drain", "toilet", "sink", "water heater", "plumb", "clog"],
  Electrical: ["outlet", "wiring", "wire", "breaker", "electrical", "power", "socket", "circuit", "light switch", "generator"],
  Masonry: ["block", "concrete", "tile", "wall crack", "foundation", "brick", "mason", "paving"],
  Carpentry: ["furniture", "cabinet", "wood", "door frame", "shelf", "carpenter", "cupboard"],
  "AC & Refrigeration": ["a/c", " ac ", "air condition", "cooling", "fridge", "refrigerat", "not cooling", "compressor", "freezer"],
  Landscaping: ["lawn", "yard", "garden", "grass", "trim", "hedge", "landscap", "overgrown"],
  Welding: ["weld", "gate", "grille", "metal", "steel", "railing"],
  Cleaning: ["clean", "deep clean", "mess", "dust", "sanitiz", "mold"],
};

export interface ParsedIntent {
  categoryName: string | null;
}

export function parseIntent(text: string): ParsedIntent {
  const normalized = ` ${text.toLowerCase()} `;

  let bestMatch: { categoryName: string; hits: number } | null = null;
  for (const [categoryName, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    const hits = keywords.filter((keyword) => normalized.includes(keyword)).length;
    if (hits > 0 && (!bestMatch || hits > bestMatch.hits)) {
      bestMatch = { categoryName, hits };
    }
  }

  return { categoryName: bestMatch?.categoryName ?? null };
}
