import { rankAvailableProducts } from "./skinQuizEngine.js";
import {
  ROUTINE_CATEGORIES,
  parseRoutineBudget,
  sanitizeRoutinePreferences,
} from "./skinRoutinePreferences.js";

// A more expensive product with the same/lower score cannot improve any plan.
// The existing integer scoring rules keep each category's frontier small.
function priceFrontier(candidates) {
  const sorted = [...candidates].sort(
    (a, b) =>
      a.product.price - b.product.price || b.score - a.score || a.originalIndex - b.originalIndex
  );
  let strongest = -Infinity;
  return sorted.filter((candidate) => {
    if (candidate.score <= strongest) return false;
    strongest = candidate.score;
    return true;
  });
}

function betterPlan(candidate, current) {
  if (candidate.items.length !== current.items.length)
    return candidate.items.length > current.items.length;
  if (candidate.score !== current.score) return candidate.score > current.score;
  return candidate.total < current.total;
}

export function buildRoutinePlan(products, profile, preferences = {}, locale = "id") {
  const parsed = parseRoutineBudget(preferences?.budget);
  const safe = sanitizeRoutinePreferences(preferences);
  const ranked = rankAvailableProducts(products, profile, locale);
  const groups = ROUTINE_CATEGORIES.map((category) => {
    const candidates = ranked.filter((item) => item.product.category === category);
    return {
      category,
      owned: safe.ownedCategories.includes(category),
      candidates,
      frontier: priceFrontier(candidates),
    };
  });
  let best = { items: [], total: 0, score: 0 };

  if (parsed.valid) {
    const limit = safe.budget ?? Infinity;
    function choose(index, selection) {
      if (index === groups.length) {
        if (betterPlan(selection, best)) best = selection;
        return;
      }
      const group = groups[index];
      choose(index + 1, selection);
      if (group.owned) return;
      for (const item of group.frontier) {
        const total = selection.total + Number(item.product.price);
        if (!Number.isSafeInteger(total) || total > limit) continue;
        choose(index + 1, {
          items: [...selection.items, item],
          score: selection.score + item.score,
          total,
        });
      }
    }
    choose(0, best);
  }

  return {
    valid: parsed.valid,
    budget: safe.budget,
    total: best.total,
    remaining: safe.budget === null ? null : safe.budget - best.total,
    recommendations: best.items.map((item) => ({
      ...item,
      budgetAdjusted: groups
        .find((group) => group.category === item.product.category)
        .candidates.some((candidate) => candidate.score > item.score),
    })),
    categories: groups.map((group) => ({
      category: group.category,
      status: group.owned
        ? "owned"
        : best.items.some((item) => item.product.category === group.category)
          ? "selected"
          : group.candidates.length
            ? "budget"
            : "unavailable",
      minimumPrice: group.candidates.length
        ? Math.min(...group.candidates.map((item) => Number(item.product.price)))
        : null,
    })),
  };
}
