/**
 * Plain allergen line for a recipe, read from its own ingredient list so the two can't drift apart.
 * Covers the two major allergens that Titan Raw recipes use: tree nuts and sesame.
 * Nut names follow FDA's January 2025 allergen guidance, which no longer counts coconut as a tree nut.
 * Pure and side-effect free: safe on the server and the client.
 */

export type AllergenKey = "tree_nuts" | "sesame";

export interface Allergen {
  key: AllergenKey;
  label: string;
  /** The foods in this recipe that carry it, e.g. ["cashews"]. */
  foods: string[];
}

const TREE_NUTS: readonly [RegExp, string][] = [
  [/\balmonds?\b/i, "almonds"],
  [/\bcashews?\b/i, "cashews"],
  [/\bpecans?\b/i, "pecans"],
  [/\bwalnuts?\b/i, "walnuts"],
  [/\bmacadamias?\b/i, "macadamia nuts"],
  [/\bpistachios?\b/i, "pistachios"],
  [/\b(?:hazelnuts?|filberts?)\b/i, "hazelnuts"],
  [/\bbrazil nuts?\b/i, "Brazil nuts"],
  [/\bpine ?nuts?\b/i, "pine nuts"],
];

const SESAME: readonly [RegExp, string][] = [
  [/\bsesame\b/i, "sesame seeds"],
  [/\btahini\b/i, "tahini"],
];

function namesIn(text: string, list: readonly [RegExp, string][]): string[] {
  return list.filter(([pattern]) => pattern.test(text)).map(([, name]) => name);
}

/** `ingredients` is Prisma Json, so it arrives as unknown. Anything that isn't text is ignored. */
export function allergensIn(ingredients: unknown): Allergen[] {
  const text = (Array.isArray(ingredients) ? ingredients : []).filter((i): i is string => typeof i === "string").join("\n");
  const found: Allergen[] = [
    { key: "tree_nuts", label: "tree nuts", foods: namesIn(text, TREE_NUTS) },
    { key: "sesame", label: "sesame", foods: namesIn(text, SESAME) },
  ];
  return found.filter((a) => a.foods.length > 0);
}

/** "Contains tree nuts (cashews, walnuts) and sesame (tahini)", or null when there is nothing to warn about. */
export function allergenLine(ingredients: unknown): string | null {
  const found = allergensIn(ingredients);
  if (found.length === 0) return null;
  return `Contains ${found.map((a) => `${a.label} (${a.foods.join(", ")})`).join(" and ")}`;
}
