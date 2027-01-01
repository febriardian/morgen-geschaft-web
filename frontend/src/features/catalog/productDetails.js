const VERIFIED_PRODUCT_DETAILS = {
  p1: {
    source: "Kahf — halaman resmi produk",
    sourceUrl: "https://www.kahfeveryday.com/en/product/kahf-oil-and-acne-care-face-wash/",
    summary:
      "Pembersih wajah pria untuk kulit berminyak dan rentan berjerawat yang membantu menjaga kelembapan sambil mengangkat minyak berlebih.",
    content: "100 ml",
    category: "Face wash pria",
    packaging: "Tube flip-top",
    suitableFor: "Kulit berminyak & rentan berjerawat",
    keyIngredients: ["Zinc Gluconate", "Salicylic Acid", "Kaolin", "Sage Leaf Extract"],
  },
  p2: {
    source: "Kahf — halaman resmi produk",
    sourceUrl:
      "https://www.kahfeveryday.com/en/product/kahf-skin-energizing-and-brightening-face-wash/",
    summary:
      "Pembersih wajah pria untuk membantu kulit terasa segar, tampak cerah, tetap terhidrasi, dan bebas minyak hingga 12 jam.",
    content: "100 ml",
    category: "Face wash pria",
    packaging: "Tube flip-top",
    suitableFor: "Kulit kusam, berminyak, atau kurang terhidrasi",
    keyIngredients: ["Niacinamide", "Kaolin", "Spearmint Leaf Extract", "Grapefruit Fruit Extract"],
  },
  p3: {
    source: "Kahf — halaman resmi produk",
    sourceUrl:
      "https://www.kahfeveryday.com/en/product/kahf-bright-revitalizing-aminogel-face-wash/",
    summary:
      "Face wash lembut ber-pH rendah dengan formula non-foaming untuk membantu kulit tampak lebih cerah.",
    content: "100 ml",
    category: "Face wash pria",
    packaging: "Tube flip-top",
    suitableFor: "Semua jenis kulit, termasuk kulit sensitif",
    keyIngredients: [
      "Niacinamide",
      "3-O-Ethyl Ascorbic Acid",
      "Panthenol",
      "Licorice Root Extract",
      "15 Amino Acids",
    ],
  },
  p4: {
    source: "Kahf — halaman resmi produk",
    sourceUrl:
      "https://www.kahfeveryday.com/en/product/kahf-triple-action-oil-and-comedo-defense-face-wash/",
    summary:
      "Pembersih wajah pria 3-in-1 untuk membantu mengontrol minyak berlebih, melawan komedo, dan menjaga kulit tetap bersih.",
    content: "100 ml",
    category: "Face wash pria",
    packaging: "Tube flip-top",
    suitableFor: "Kulit berminyak & berkomedo",
    keyIngredients: ["Kaolin", "Bentonite", "Charcoal Powder", "Salicylic Acid", "Tea Tree Oil"],
  },
  p5: {
    source: "Somethinc — halaman resmi produk",
    sourceUrl: "https://www.somethinc.com/en/product/detail/low-ph-gentle-jelly-cleanser",
    summary:
      "Pembersih wajah bertekstur jelly dengan pH rendah yang dirancang lembut dan tidak membuat kulit terasa tertarik.",
    content: "100 ml",
    category: "Face cleanser",
    packaging: "Tube flip-top",
    suitableFor: "Semua jenis kulit, termasuk kulit sensitif",
    keyIngredients: [
      "Japanese Mugwort",
      "Tea Tree",
      "Centella Asiatica",
      "Calendula",
      "Peppermint",
    ],
  },
  p6: {
    source: "Wardah — halaman resmi produk",
    sourceUrl:
      "https://www.wardahbeauty.com/id/product/skincare/crystal-secret-foaming-cleanser-with-natural-ahapha",
    summary:
      "Foaming cleanser yang membantu mengangkat sel kulit mati, minyak, kotoran, dan sisa makeup secara lembut.",
    content: "100 ml",
    category: "Foaming cleanser",
    packaging: "Tube flip-top",
    suitableFor: "Semua jenis kulit",
    keyIngredients: ["Natural AHA", "PHA", "Sustainable Moistbeads", "Edelweiss Extract"],
  },
  p7: {
    source: "Kahf — halaman resmi produk",
    sourceUrl: "https://www.kahfeveryday.com/en/product/kahf-acne-fight-and-relaxing-body-wash/",
    summary:
      "Body wash pria yang membantu merawat jerawat tubuh dan kemerahan, membersihkan kulit, serta menjaga hidrasi.",
    content: "200 ml",
    category: "Body wash pria",
    packaging: "Botol flip-top",
    suitableFor: "Kulit tubuh yang rentan jerawat & kemerahan",
    keyIngredients: ["Zinc PCA", "Panthenol", "Menthol", "Allantoin", "Spearmint Leaf Extract"],
  },
  p8: {
    source: "Implora — halaman resmi produk",
    sourceUrl: "https://implora.co.id/implora-perfect-shield-sunscreen-en",
    summary:
      "Gel sunscreen ringan SPF 40 PA++++ untuk membantu melindungi kulit dari UVA dan UVB tanpa terasa lengket.",
    content: "50 ml",
    category: "Gel sunscreen SPF 40 PA++++",
    packaging: "Tube flip-top",
    suitableFor: "Kulit yang membutuhkan perlindungan UVA/UVB harian",
    keyIngredients: ["Hyaluronic Acid", "Almond Extract", "Aloe Vera Extract"],
  },
  p9: {
    source: "Watsons Indonesia — informasi produk",
    sourceUrl: "https://www.watsons.co.id/en/the-originote-acne-b5-serum-20ml/p/BP_39669",
    summary:
      "Serum untuk kulit berjerawat yang membantu merawat jerawat, minyak berlebih, dan kemerahan.",
    content: "20 ml",
    category: "Acne serum",
    packaging: "Botol pump",
    suitableFor: "Kulit berjerawat & cenderung berminyak",
    keyIngredients: ["Salicylic Acid", "Panthenol", "Tamanu Oil"],
  },
  kahfAcnePore: {
    source: "Watsons Indonesia — informasi produk",
    sourceUrl:
      "https://www.watsons.co.id/en/kahf-acne-and-pore-cleanse-scrub-face-wash-100-ml/p/BP_42102",
    summary:
      "Scrub face wash pria dengan Cica+ Complex dan butiran UltraSpherical untuk membantu membersihkan pori, mengangkat sel kulit mati, dan merawat kulit rentan jerawat tanpa membuat kering.",
    content: "100 ml",
    category: "Face wash pria (scrub)",
    packaging: "Tube flip-top",
    suitableFor: "Kulit berminyak, berpori besar & rentan jerawat",
    keyIngredients: [
      "Salicylic Acid",
      "Niacinamide",
      "Centella Asiatica",
      "Allantoin",
      "Camellia Sinensis Leaf Extract",
    ],
  },
};

const VERIFIED_PRODUCT_DETAILS_EN = {
  p1: {
    source: "Official Kahf product page",
    sourceUrl: "https://www.kahfeveryday.com/en/product/kahf-oil-and-acne-care-face-wash/",
    summary:
      "A men's face wash for oily skin that is prone to acne. It helps maintain moisture while removing excess oil.",
    content: "100 ml",
    category: "Men's face wash",
    packaging: "Flip top tube",
    suitableFor: "Oily skin that is prone to acne",
    keyIngredients: ["Zinc Gluconate", "Salicylic Acid", "Kaolin", "Sage Leaf Extract"],
  },
  p2: {
    source: "Official Kahf product page",
    sourceUrl:
      "https://www.kahfeveryday.com/en/product/kahf-skin-energizing-and-brightening-face-wash/",
    summary:
      "A men's face wash that helps the skin feel fresh, look brighter, stay hydrated, and remain free from excess oil for up to 12 hours.",
    content: "100 ml",
    category: "Men's face wash",
    packaging: "Flip top tube",
    suitableFor: "Dull, oily, or dehydrated skin",
    keyIngredients: ["Niacinamide", "Kaolin", "Spearmint Leaf Extract", "Grapefruit Fruit Extract"],
  },
  p3: {
    source: "Official Kahf product page",
    sourceUrl:
      "https://www.kahfeveryday.com/en/product/kahf-bright-revitalizing-aminogel-face-wash/",
    summary:
      "A gentle face wash with a low pH and a formula that does not create much foam. It helps the skin look brighter without leaving it dry.",
    content: "100 ml",
    category: "Men's face wash",
    packaging: "Flip top tube",
    suitableFor: "All skin types, including sensitive skin",
    keyIngredients: [
      "Niacinamide",
      "3-O-Ethyl Ascorbic Acid",
      "Panthenol",
      "Licorice Root Extract",
      "15 Amino Acids",
    ],
  },
  p4: {
    source: "Official Kahf product page",
    sourceUrl:
      "https://www.kahfeveryday.com/en/product/kahf-triple-action-oil-and-comedo-defense-face-wash/",
    summary:
      "A men's face wash with three main benefits. It helps control excess oil, care for comedones, and keep the skin clean.",
    content: "100 ml",
    category: "Men's face wash",
    packaging: "Flip top tube",
    suitableFor: "Oily skin with comedones",
    keyIngredients: ["Kaolin", "Bentonite", "Charcoal Powder", "Salicylic Acid", "Tea Tree Oil"],
  },
  p5: {
    source: "Official Somethinc product page",
    sourceUrl: "https://www.somethinc.com/en/product/detail/low-ph-gentle-jelly-cleanser",
    summary:
      "A gentle jelly cleanser with a low pH. It cleans the face without leaving the skin feeling dry or tight.",
    content: "100 ml",
    category: "Face cleanser",
    packaging: "Flip top tube",
    suitableFor: "All skin types, including sensitive skin",
    keyIngredients: [
      "Japanese Mugwort",
      "Tea Tree",
      "Centella Asiatica",
      "Calendula",
      "Peppermint",
    ],
  },
  p6: {
    source: "Official Wardah product page",
    sourceUrl:
      "https://www.wardahbeauty.com/id/product/skincare/crystal-secret-foaming-cleanser-with-natural-ahapha",
    summary:
      "A foaming cleanser that gently helps remove dead skin cells, excess oil, dirt, and makeup residue.",
    content: "100 ml",
    category: "Foaming cleanser",
    packaging: "Flip top tube",
    suitableFor: "All skin types",
    keyIngredients: ["Natural AHA", "PHA", "Sustainable Moistbeads", "Edelweiss Extract"],
  },
  p7: {
    source: "Official Kahf product page",
    sourceUrl: "https://www.kahfeveryday.com/en/product/kahf-acne-fight-and-relaxing-body-wash/",
    summary:
      "A men's body wash that helps care for body acne and redness. It cleans the skin while helping maintain hydration.",
    content: "200 ml",
    category: "Men's body wash",
    packaging: "Flip top bottle",
    suitableFor: "Body skin that is prone to acne and redness",
    keyIngredients: ["Zinc PCA", "Panthenol", "Menthol", "Allantoin", "Spearmint Leaf Extract"],
  },
  p8: {
    source: "Official Implora product page",
    sourceUrl: "https://implora.co.id/implora-perfect-shield-sunscreen-en",
    summary:
      "A lightweight SPF 40 PA++++ sunscreen gel that helps protect the skin from UVA and UVB without feeling sticky.",
    content: "50 ml",
    category: "SPF 40 PA++++ sunscreen gel",
    packaging: "Flip top tube",
    suitableFor: "Skin that needs daily UVA and UVB protection",
    keyIngredients: ["Hyaluronic Acid", "Almond Extract", "Aloe Vera Extract"],
  },
  p9: {
    source: "Watsons Indonesia product information",
    sourceUrl: "https://www.watsons.co.id/en/the-originote-acne-b5-serum-20ml/p/BP_39669",
    summary:
      "A serum for skin that is prone to acne. It helps care for breakouts, excess oil, and redness.",
    content: "20 ml",
    category: "Acne care serum",
    packaging: "Pump bottle",
    suitableFor: "Oily skin that is prone to acne",
    keyIngredients: ["Salicylic Acid", "Panthenol", "Tamanu Oil"],
  },
  kahfAcnePore: {
    source: "Watsons Indonesia product information",
    sourceUrl:
      "https://www.watsons.co.id/en/kahf-acne-and-pore-cleanse-scrub-face-wash-100-ml/p/BP_42102",
    summary:
      "A men's scrub face wash with Cica+ Complex and UltraSpherical scrub beads that helps clean pores, lift dead skin cells, and care for acne-prone skin without over-drying.",
    content: "100 ml",
    category: "Men's scrub face wash",
    packaging: "Flip top tube",
    suitableFor: "Oily, large-pored & acne-prone skin",
    keyIngredients: [
      "Salicylic Acid",
      "Niacinamide",
      "Centella Asiatica",
      "Allantoin",
      "Camellia Sinensis Leaf Extract",
    ],
  },
};

function findVerifiedProductDetails(product, locale = "id") {
  if (!product) return null;
  const details = locale === "en" ? VERIFIED_PRODUCT_DETAILS_EN : VERIFIED_PRODUCT_DETAILS;
  if (details[product.id]) return details[product.id];

  const normalizedName = String(product.name || "").toLowerCase();
  if (
    normalizedName.includes("skin energizing") ||
    normalizedName.includes("energizing and brightening")
  )
    return details.p2;
  if (normalizedName.includes("oil and acne care")) return details.p1;
  if (normalizedName.includes("bright revitalizing aminogel")) return details.p3;
  if (normalizedName.includes("triple action oil and comedo")) return details.p4;
  if (normalizedName.includes("low ph gentle jelly cleanser")) return details.p5;
  if (
    normalizedName.includes("crystal secret") &&
    (normalizedName.includes("cleanser") || normalizedName.includes("facewash"))
  )
    return details.p6;
  if (normalizedName.includes("acne fight") && normalizedName.includes("body wash"))
    return details.p7;
  if (normalizedName.includes("perfect shield") && normalizedName.includes("sunscreen"))
    return details.p8;
  if (normalizedName.includes("acne b5 serum")) return details.p9;
  if (
    normalizedName.includes("acne and pore cleanse") ||
    normalizedName.includes("acne & pore cleanse")
  )
    return details.kahfAcnePore;
  return null;
}

function buildBundleDetails(product, products = [], locale = "id") {
  const items = (product.bundleItems || [])
    .map((itemId) => products.find((candidate) => candidate.id === itemId))
    .filter(Boolean);

  if (!items.length) return null;

  const itemNames = items.map((item) => item.name);
  const keyIngredients = [
    ...new Set(
      items.flatMap(
        (item) => findVerifiedProductDetails(item, locale)?.keyIngredients || item.ingredients || []
      )
    ),
  ].slice(0, 6);
  const normalizedName = String(product.name || "").toLowerCase();
  const isEnglish = locale === "en";
  const suitableFor = normalizedName.includes("acne")
    ? isEnglish
      ? "Oily skin that is prone to acne"
      : "Kulit berminyak & rentan berjerawat"
    : normalizedName.includes("protection")
      ? isEnglish
        ? "A daily skin protection routine"
        : "Rutinitas perlindungan kulit harian"
      : isEnglish
        ? "A care routine based on the products in the bundle"
        : "Rutinitas perawatan sesuai isi paket";

  return {
    source: isEnglish
      ? "Morgen Geschäft catalog and bundle data"
      : "data paket dan produk di katalog Morgen Geschäft",
    sourceUrl: null,
    isBundle: true,
    summary: isEnglish
      ? `This bundle includes ${itemNames.join(" and ")}. The bundle price is lower than buying each product separately.`
      : `Paket berisi ${itemNames.join(" dan ")} dengan harga paket yang lebih hemat daripada pembelian satuan.`,
    content: isEnglish ? `${items.length} products` : `${items.length} produk`,
    category: isEnglish ? "Care bundle" : "Paket perawatan",
    packaging: isEnglish ? "Packed together as one bundle" : "Dikemas sebagai satu paket",
    suitableFor,
    keyIngredients,
  };
}

function getVerifiedProductDetails(product, products = [], locale = "id") {
  return (
    findVerifiedProductDetails(product, locale) ||
    (product?.category === "bundle" ? buildBundleDetails(product, products, locale) : null)
  );
}

export { getVerifiedProductDetails };
