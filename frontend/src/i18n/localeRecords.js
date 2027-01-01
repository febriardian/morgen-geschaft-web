import { normalizeLocale } from "./localeRouting.js";

const PRODUCT_EN = {
  b1: {
    name: "Acne Care Starter Kit",
    tag: "BUNDLE · SAVE 15%",
    blurb:
      "A complete acne care set with face wash and B5 acne serum. Save 15% compared with buying each item separately.",
  },
  b2: {
    name: "Daily Protection Set",
    tag: "BUNDLE · SAVE 10%",
    blurb:
      "A gentle cleanser and SPF 40 sunscreen. This practical duo supports daily protection and saves you IDR 6,000.",
  },
  p1: {
    name: "Kahf Oil and Acne Care Face Wash",
    blurb:
      "A men's facial cleanser for oily skin that is prone to acne. It helps remove excess oil and cleanse the pores.",
  },
  p1782544937735: {
    name: "Kahf Acne and Pore Cleanse",
    blurb:
      "A gentle facial scrub with salicylic acid that helps lift dead skin cells, cleanse pores, and calm breakouts.",
  },
  p2: {
    name: "Kahf Energizing and Brightening Face Wash",
    blurb:
      "Refreshes skin that looks tired and dull. The cooling sensation leaves the face feeling more energized.",
  },
  p3: {
    name: "Kahf Bright Revitalizing AminoGel",
    blurb:
      "A gentle cleansing gel with amino acids and vitamin C. It helps brighten the skin without stripping away moisture.",
  },
  p4: {
    name: "Kahf Triple Action Oil and Comedo Defense",
    blurb:
      "A charcoal formula with three benefits. It helps remove comedones, control excess oil, and keep pores clean.",
  },
  p5: {
    name: "Somethinc Low pH Gentle Jelly Cleanser",
    blurb:
      "A gentle jelly cleanser with a low pH. It helps maintain skin balance without leaving the face dry or tight.",
  },
  p6: {
    name: "Wardah Crystal Secret Facewash",
    blurb:
      "A daily cleanser that helps reduce dullness and maintain a more even and radiant complexion.",
  },
  p7: {
    name: "Kahf Body Wash Relaxing and Acne Fight",
    blurb:
      "A men's body wash that helps care for body acne while providing a relaxing shower experience.",
  },
  p8: {
    name: "Implora Perfect Shield Sunscreen SPF 40 PA++++",
    blurb:
      "A lightweight, affordable sunscreen that protects against UVA and UVB without feeling sticky.",
  },
  p9: {
    name: "The Originote Acne B5 Serum",
    blurb:
      "A daily panthenol serum that helps soothe redness and support the skin barrier for skin that is prone to acne.",
  },
};

const BLOG_EN = {
  "blog-1": {
    title: "The Correct Skincare Order for Beginners",
    excerpt:
      "Not sure where to start? Follow this simple skincare order to build an effective routine.",
    readTime: "3 min read",
    tags: ["basic skincare", "beginners"],
    content: `Many beginners buy several skincare products without knowing the right order. Applying them in the correct sequence helps each active ingredient work more effectively.

**1. Cleanser**
Always start with clean skin. Choose a gel cleanser for oily skin. A jelly or cream cleanser is usually more comfortable for dry or sensitive skin.

**2. Serum or Treatment**
Serums contain concentrated active ingredients. Salicylic acid or niacinamide can support acne care. Hyaluronic acid is a useful option when the skin needs hydration.

**3. Moisturizer**
Moisturizer locks in hydration and supports the skin barrier. Oily skin still needs this step.

**4. Sunscreen in the Morning**
UV protection is one of the most effective ways to reduce early signs of aging. Use at least SPF 30 and reapply every 2–3 hours when you are outdoors.

Tip: start with only two products, a cleanser and sunscreen. Add a serum after two or three weeks once your skin is comfortable with the routine.`,
  },
  "blog-2": {
    title: "Salicylic Acid vs Niacinamide: Which One Do You Need?",
    excerpt:
      "Both are popular for acne care, but they work differently. Here is how to choose the right one.",
    readTime: "4 min read",
    tags: ["active ingredients", "acne care"],
    content: `Both ingredients are commonly used for acne care, but they support the skin in different ways.

**Salicylic Acid (BHA)**
- It dissolves in oil, so it can work inside the pores
- It is suitable for blackheads, whiteheads, and oily skin
- A common concentration is 0.5–2%
- Frequent use may leave the skin feeling dry

**Niacinamide (Vitamin B3)**
- It helps calm redness and irritation
- It supports sebum control without making the skin feel excessively dry
- It helps strengthen the skin barrier
- A common concentration is 2–10%
- Most skin types tolerate it well

**Which one should you choose?**
- Choose salicylic acid when comedones and visible pores are the main concern
- Choose niacinamide when the skin is sensitive or acne looks inflamed
- Both ingredients can be used in one routine. For example, use niacinamide in the morning and salicylic acid at night

Several products at Morgen Geschäft combine both ingredients in balanced formulas.`,
  },
  "blog-3": {
    title: "Why Sunscreen Is Essential, Even Indoors",
    excerpt:
      "UVA can pass through windows. This is why dermatologists consider sunscreen an essential daily step.",
    readTime: "4 min read",
    tags: ["sunscreen", "UV protection"],
    content: `Many people skip sunscreen when staying indoors. However, UVA is associated with premature aging and hyperpigmentation, and it can pass through window glass.

**Facts people often overlook**
- Window glass blocks much of UVB, but it does not block all UVA
- Blue light from phones and laptops may contribute to skin stress, although its effect is much smaller than UV exposure
- UV damage builds over time and may become visible years later

**How to choose sunscreen**
- SPF 30 is suitable for everyday use, while SPF 50 is useful for longer outdoor activity
- PA++++ indicates a high level of UVA protection
- Chemical sunscreen often feels lighter. Mineral sunscreen may feel more comfortable on sensitive skin
- Reapply every 2–3 hours during direct sun exposure

Sunscreen is one of the most valuable skincare products for long term care. Its benefits become clearer over time.`,
  },
};

const LOCALIZABLE_FIELDS = [
  "name",
  "tag",
  "blurb",
  "title",
  "excerpt",
  "content",
  "description",
  "label",
  "readTime",
  "seoTitle",
  "seoDescription",
  "benefit",
  "usage",
];

function localizedField(record, field, locale, fallbackRecord) {
  if (!record) return "";
  if (locale === "id") {
    const value = record[field];
    if (value && typeof value === "object" && !Array.isArray(value))
      return value.id ?? value.en ?? "";
    return value ?? "";
  }

  const nestedValue = record[field];
  if (nestedValue && typeof nestedValue === "object" && !Array.isArray(nestedValue)) {
    return nestedValue.en ?? nestedValue.id ?? "";
  }

  const translations = record.translations?.en || record.i18n?.en || null;
  const candidates = [
    translations?.[field],
    record[`${field}En`],
    record[`${field}_en`],
    fallbackRecord?.[field],
    record[field],
  ];
  return candidates.find((value) => value !== undefined && value !== null && value !== "") ?? "";
}

export function localizeRecord(record, locale, type = "generic") {
  if (!record || typeof record !== "object") return record;
  const lang = normalizeLocale(locale);
  const fallback =
    type === "product" ? PRODUCT_EN[record.id] : type === "blog" ? BLOG_EN[record.id] : null;
  const localized = { ...record, _raw: record, locale: lang };

  LOCALIZABLE_FIELDS.forEach((field) => {
    if (
      field in record ||
      fallback?.[field] !== undefined ||
      record[`${field}En`] !== undefined ||
      record[`${field}_en`] !== undefined
    ) {
      localized[field] = localizedField(record, field, lang, fallback);
    }
  });

  if (Array.isArray(record.ingredients)) {
    const ingredientsEn =
      record.ingredientsEn || record.ingredients_en || record.translations?.en?.ingredients;
    localized.ingredients =
      lang === "en" && Array.isArray(ingredientsEn) ? ingredientsEn : record.ingredients;
  }
  if (Array.isArray(record.tags)) {
    const tagsEn =
      record.tagsEn || record.tags_en || record.translations?.en?.tags || fallback?.tags;
    localized.tags = lang === "en" && Array.isArray(tagsEn) ? tagsEn : record.tags;
  }
  if (Array.isArray(record.bundleItems)) localized.bundleItems = [...record.bundleItems];
  return localized;
}

export function rawRecord(record) {
  return record?._raw || record;
}
