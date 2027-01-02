import { describe, expect, it } from "vitest";
import { evaluateSkinQuiz, readSavedQuizResult, saveQuizResult } from "./skinQuizEngine.js";
import { SKIN_QUIZ_STORAGE_KEY, SKIN_QUIZ_VERSION } from "./skinQuizData.js";
import { buildRoutinePlan } from "./skinRoutinePlanner.js";
import { parseRoutineBudget, sanitizeRoutinePreferences } from "./skinRoutinePreferences.js";

const answers = {
  afterCleansing: "oily",
  duringDay: "oily",
  productComfort: "rarelyReactive",
  mainConcern: "acne",
  routinePriority: "oilControl",
};
const profile = evaluateSkinQuiz(answers);
const products = [
  {
    id: "premium",
    name: "Oil control acne gentle cleanser",
    category: "facewash",
    price: 60000,
    stock: 2,
  },
  { id: "basic", name: "Oil control acne cleanser", category: "facewash", price: 30000, stock: 2 },
  { id: "serum-test", name: "Oily acne serum", category: "serum", price: 40000, stock: 2 },
  { id: "sun-test", name: "Sunscreen SPF", category: "sunscreen", price: 30000, stock: 2 },
];

describe("budget-aware product combinations", () => {
  it("chooses a lower-cost alternative to fit three categories instead of two", () => {
    const plan = buildRoutinePlan(products, profile, { budget: 100000 });
    expect(plan.recommendations.map((item) => item.product.id)).toEqual([
      "basic",
      "serum-test",
      "sun-test",
    ]);
    expect(plan.total).toBe(100000);
    expect(plan.remaining).toBe(0);
    expect(plan.recommendations[0].budgetAdjusted).toBe(true);
  });

  it("recalculates a partial plan for a smaller budget, including zero", () => {
    const partial = buildRoutinePlan(products, profile, { budget: 60000 });
    expect(partial.recommendations.map((item) => item.product.id)).toEqual(["basic", "sun-test"]);
    expect(partial.categories.find((item) => item.category === "serum").status).toBe("budget");
    for (const budget of [0, 1, 29999, 30000, 59999, 60000, 100000, 130000]) {
      const plan = buildRoutinePlan(products, profile, { budget });
      expect(plan.total).toBeLessThanOrEqual(budget);
      expect(plan.remaining).toBeGreaterThanOrEqual(0);
      expect(new Set(plan.recommendations.map((item) => item.product.category)).size).toBe(
        plan.recommendations.length
      );
    }
    expect(buildRoutinePlan(products, profile, { budget: 0 }).recommendations).toEqual([]);
  });

  it("uses score before cost when coverage is equal, then prefers a lower price on ties", () => {
    const unlimited = buildRoutinePlan(products, profile);
    expect(unlimited.recommendations[0].product.id).toBe("premium");
    const duplicate = { ...products[1], id: "cheaper", price: 20000 };
    const owned = { budget: 50000, ownedCategories: ["serum", "sunscreen"] };
    expect(
      buildRoutinePlan([...products, duplicate], profile, owned).recommendations[0].product.id
    ).toBe("cheaper");
  });

  it("skips owned categories regardless of budget and reports all-owned plans without purchases", () => {
    const preferences = { budget: 70000, ownedCategories: ["facewash"] };
    const plan = buildRoutinePlan(products, profile, preferences);
    expect(plan.recommendations.map((item) => item.product.id)).toEqual(["serum-test", "sun-test"]);
    expect(plan.categories[0].status).toBe("owned");
    const all = buildRoutinePlan(products, profile, {
      budget: 0,
      ownedCategories: ["facewash", "serum", "sunscreen"],
    });
    expect(all.recommendations).toEqual([]);
    expect(all.total).toBe(0);
    expect(all.categories.every((item) => item.status === "owned")).toBe(true);
  });

  it("distinguishes unavailable choices from budget omissions and rejects invalid prices", () => {
    const invalid = [
      { ...products[0], stock: 0 },
      { ...products[1], isArchived: true },
      { ...products[2], price: NaN },
      { ...products[2], id: "negative", price: -1 },
      { ...products[2], id: "fractional", price: 1.5 },
      { ...products[2], id: "infinite", price: Infinity },
      products[3],
    ];
    const plan = buildRoutinePlan(invalid, profile, { budget: 10000 });
    expect(plan.recommendations).toEqual([]);
    expect(plan.categories.map((item) => item.status)).toEqual([
      "unavailable",
      "unavailable",
      "budget",
    ]);
  });

  it("replaces products after stock or price changes and keeps English explanations", () => {
    const changed = products.map((product) =>
      product.id === "basic" ? { ...product, stock: 0 } : product
    );
    const before = buildRoutinePlan(products, profile, { budget: 100000 });
    const after = buildRoutinePlan(changed, profile, { budget: 100000 }, "en");
    expect(after.recommendations.some((item) => item.product.id === "basic")).toBe(false);
    expect(after.total).toBeLessThanOrEqual(100000);
    expect(before.recommendations).not.toEqual(after.recommendations);
    expect(after.recommendations[0].reason).toMatch(/product|skin/i);
    const increased = products.map((product) => ({ ...product, price: product.price + 50000 }));
    expect(buildRoutinePlan(increased, profile, { budget: 60000 }).recommendations).toEqual([]);
  });
});

describe("budget validation and preference storage", () => {
  it("accepts whole rupiah amounts, Indonesian thousands separators and no-limit input", () => {
    expect(parseRoutineBudget("150.000")).toEqual({ valid: true, budget: 150000 });
    expect(parseRoutineBudget("0")).toEqual({ valid: true, budget: 0 });
    expect(parseRoutineBudget("")).toEqual({ valid: true, budget: null });
    for (const budget of [-1, NaN, Infinity, "1e5", "1.50", "1000000001", "<script>"]) {
      expect(parseRoutineBudget(budget).valid).toBe(false);
      expect(buildRoutinePlan(products, profile, { budget }).valid).toBe(false);
      expect(buildRoutinePlan(products, profile, { budget }).recommendations).toEqual([]);
    }
    expect(
      sanitizeRoutinePreferences({ budget: 0, ownedCategories: ["serum", "serum", "bodywash"] })
    ).toEqual({ budget: 0, ownedCategories: ["serum"] });
  });

  it("persists preferences only with consent, and reads legacy answers without a budget", () => {
    const values = new Map();
    const storage = {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
      removeItem: (key) => values.delete(key),
    };
    const preferences = { budget: 60000, ownedCategories: ["facewash"] };
    expect(saveQuizResult(answers, false, storage, preferences)).toBe(false);
    expect(values.size).toBe(0);
    expect(saveQuizResult(answers, true, storage, preferences)).toBe(true);
    expect(readSavedQuizResult(storage).preferences).toEqual(preferences);
    storage.setItem(
      SKIN_QUIZ_STORAGE_KEY,
      JSON.stringify({ answers, consent: true, version: SKIN_QUIZ_VERSION })
    );
    expect(readSavedQuizResult(storage).preferences).toEqual({ budget: null, ownedCategories: [] });
    storage.setItem(
      SKIN_QUIZ_STORAGE_KEY,
      JSON.stringify({
        answers,
        consent: true,
        version: SKIN_QUIZ_VERSION,
        preferences: { budget: -10 },
      })
    );
    expect(readSavedQuizResult(storage)).toBeNull();
    expect(saveQuizResult(answers, true, storage, { budget: "invalid" })).toBe(false);
  });
});
