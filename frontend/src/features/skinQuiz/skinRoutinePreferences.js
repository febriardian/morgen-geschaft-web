export const ROUTINE_CATEGORIES = ["facewash", "serum", "sunscreen"];

export const ROUTINE_CATEGORY_LABELS = {
  facewash: { id: "Pembersih", en: "Cleanser" },
  serum: { id: "Serum", en: "Serum" },
  sunscreen: { id: "Sunscreen", en: "Sunscreen" },
};

export function parseRoutineBudget(value) {
  if (value === null || value === undefined || String(value).trim() === "") {
    return { valid: true, budget: null };
  }
  const text = String(value).trim();
  if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(text)) {
    return { valid: false, budget: null };
  }
  const budget = Number(text.replaceAll(".", ""));
  return {
    valid: Number.isSafeInteger(budget) && budget >= 0 && budget <= 1_000_000_000,
    budget,
  };
}

export function sanitizeRoutinePreferences(value) {
  const parsed = parseRoutineBudget(value?.budget);
  const owned = Array.isArray(value?.ownedCategories) ? value.ownedCategories : [];
  return {
    budget: parsed.valid ? parsed.budget : null,
    ownedCategories: ROUTINE_CATEGORIES.filter((category) => owned.includes(category)),
  };
}
