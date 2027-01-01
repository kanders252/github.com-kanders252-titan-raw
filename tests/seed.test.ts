import { describe, expect, it } from "vitest";
import { SEED_RECIPES, assertSeedCompliance } from "../prisma/seed";
import { validateRawCompliance } from "@/lib/compliance";

const REQUIRED = [
  "Jungle Juice", "High-Protein Veggie Salad", "Chocolate Pecan Pie", "Raw Caesar Salad",
  "Wild Blueberry Glow Smoothie", "Creamy Lemon Garlic Pasta Alfredo", "Carrot Cake",
  "Rainbow Buddha Bowls", "Cauliflower Wings", "Mac n' Cheese", "Lasagna", "Carrot Bacon",
  "Garden Glow Juice", "Cream Cheese", "Raw Zucchini Noodle Pad Thai",
];

describe("seed data", () => {
  it("contains every required recipe", () => {
    const titles = SEED_RECIPES.map((r) => r.title);
    for (const t of REQUIRED) expect(titles).toContain(t);
  });

  it.each(SEED_RECIPES.map((r) => [r.title, r] as const))("%s passes raw compliance", (_t, r) => {
    expect(validateRawCompliance(r).violations).toEqual([]);
  });

  it("the seed gate throws when any recipe is non-compliant", () => {
    const bad = { ...SEED_RECIPES[0], ingredients: ["roasted cashews"] };
    expect(() => assertSeedCompliance([...SEED_RECIPES, bad])).toThrow(/failed raw compliance/);
  });
});

describe("seed data: food safety", () => {
  const text = (r: (typeof SEED_RECIPES)[number]) => [...r.ingredients, ...r.instructions].join(" ").toLowerCase();

  // FDA, "Selecting and Serving Produce Safely": people more vulnerable to foodborne illness
  // should avoid raw or lightly cooked sprouts of any kind.
  it.each(SEED_RECIPES.map((r) => [r.title, r] as const))("%s has no raw sprouts", (_t, r) => {
    expect(text(r)).not.toMatch(/\bsprout/);
    expect(r.prepTechniques).not.toContain("sprout");
  });

  // FDA, "Are You Storing Food Safely?": foods needing refrigeration must not sit at room
  // temperature for more than two hours.
  it.each(SEED_RECIPES.map((r) => [r.title, r] as const))("%s has no room-temperature holding", (_t, r) => {
    expect(text(r)).not.toMatch(/room temperature|ferment/);
    expect(r.prepTechniques).not.toContain("ferment");
  });
});
