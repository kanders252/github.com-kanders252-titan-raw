import { describe, expect, it } from "vitest";
import { SEED_RECIPES } from "../prisma/seed";
import { allergenLine, allergensIn } from "@/lib/allergens";

describe("allergen line", () => {
  // Written out by hand from the ingredient lists, so a broken pattern can't pass its own test.
  const EXPECTED: Record<string, string> = {
    "Chocolate Pecan Pie": "Contains tree nuts (pecans)",
    "Raw Caesar Salad": "Contains tree nuts (cashews)",
    "Creamy Lemon Garlic Pasta Alfredo": "Contains tree nuts (cashews)",
    "Carrot Cake": "Contains tree nuts (cashews, walnuts)",
    "Mac n' Cheese": "Contains tree nuts (cashews)",
    Lasagna: "Contains tree nuts (macadamia nuts, pine nuts)",
    "Cream Cheese": "Contains tree nuts (cashews)",
    "Raw Zucchini Noodle Pad Thai": "Contains tree nuts (almonds)",
    "Rainbow Buddha Bowls": "Contains sesame (sesame seeds)",
  };

  it.each(SEED_RECIPES.map((r) => [r.title, r] as const))("%s", (title, r) => {
    expect(allergenLine(r.ingredients)).toBe(EXPECTED[title] ?? null);
  });

  it("covers every expected recipe", () => {
    const titles = SEED_RECIPES.map((r) => r.title);
    for (const t of Object.keys(EXPECTED)) expect(titles).toContain(t);
  });

  it("names both allergens when a recipe has both", () => {
    expect(allergenLine(["1 tbsp raw tahini", "1/4 cup walnuts"])).toBe("Contains tree nuts (walnuts) and sesame (tahini)");
  });

  it("does not mistake coconut, nutmeg or seeds for tree nuts", () => {
    expect(allergensIn(["coconut meat", "1/2 tsp nutmeg", "sunflower seeds", "coconut aminos", "butternut squash"])).toEqual([]);
  });

  it("is safe on anything that isn't a list of text", () => {
    expect(allergenLine(null)).toBeNull();
    expect(allergenLine("almonds")).toBeNull();
    expect(allergenLine([1, null])).toBeNull();
  });
});
