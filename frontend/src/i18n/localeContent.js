import {
  normalizeLocale,
  getLocaleFromPath,
  routePath,
  switchLocalePath,
  categoryIdFromSlug,
  blogCategoryIdFromSlug,
  internalSectionId,
  localizedSectionHash,
} from "./localeRouting.js";

const HERO_EN = [
  {
    label: "SALICYLIC ACID & ZINC",
    headline: "Start with a cleanse.",
    accent: "Then your skincare.",
    subtext: "Face wash with salicylic acid and zinc. See the product page for directions.",
  },
  {
    label: "SPF 40 PA++++",
    headline: "Sunscreen first,",
    accent: "before heading out.",
    subtext: "SPF 40 PA++++. Check the product page for ingredients and directions.",
  },
  {
    label: "PANTHENOL B5 · ACNE-PRONE",
    headline: "Choosing a serum?",
    accent: "Know the ingredients.",
    subtext: "Read about Panthenol B5, its benefits, and how to use it before buying.",
  },
];

const FAQ_EN = [
  {
    category: "Orders",
    q: "How do I place an order?",
    a: "Add products to your cart and check out. Enter your address, choose a courier, and pay through Midtrans.",
  },
  {
    category: "Orders",
    q: "Can I change or cancel an order?",
    a: "Contact us on WhatsApp with your order number. Changes or cancellations are only possible before packing.",
  },
  {
    category: "Shipping",
    q: "How much is shipping?",
    a: "Shipping is calculated at checkout based on your address. Choose a courier and check the cost before paying.",
  },
  {
    category: "Shipping",
    q: "How long does delivery take?",
    a: "Orders are processed within one business day after payment confirmation. Delivery takes an estimated 2–4 business days in Java or 4–7 outside Java, depending on the courier.",
  },
  {
    category: "Shipping",
    q: "How do I track an order?",
    a: "Open Track Order and enter your order ID and checkout WhatsApp number. Tracking numbers are available after dispatch.",
  },
  {
    category: "Payment",
    q: "Which payment methods are available?",
    a: "Choose an available method at Midtrans checkout, such as bank transfer, virtual account, or QRIS.",
  },
  {
    category: "Payment",
    q: "Is cash on delivery available?",
    a: "Check Shopee for COD options. Availability depends on the courier and your address. For WhatsApp orders, ask our team first.",
  },
  {
    category: "Payment",
    q: "I have paid, but the order status has not changed. What should I do?",
    a: "Wait a few minutes. If the status is unchanged after 30 minutes, send your order ID and proof of payment to us on WhatsApp.",
  },
  {
    category: "Products",
    q: "Are the products authentic?",
    a: "Yes, we sell authentic products from official brands.",
  },
  {
    category: "Products",
    q: "How do I choose a product for my skin?",
    a: "Check the ingredients, benefits, and skin-type guidance on the product page. You can also ask GESA about product information.",
  },
  {
    category: "Returns",
    q: "What if an item arrives damaged or incorrect?",
    a: "Submit a claim in Track Order within 72 hours of delivery. Select the item, describe the issue, and upload 1–3 photos. Wait for approval and return instructions before sending anything back.",
  },
  {
    category: "Returns",
    q: "Can an opened product be returned?",
    a: "No, unless the item arrived damaged, defective, or incorrect. All claims are reviewed by our team.",
  },
];

const CATEGORY_LABELS_EN = {
  semua: "All",
  facewash: "Face Wash",
  bodywash: "Body Wash",
  sunscreen: "Sunscreen",
  serum: "Serum",
  bundle: "Bundles",
};

const BLOG_CATEGORY_LABELS_EN = {
  "panduan-skincare": "Skincare Guides",
  "bahan-aktif": "Active Ingredients",
  "perawatan-harian": "Daily Care",
  "berita-produk": "Product News",
};

const ORDER_STATUS_EN = {
  pending: "Awaiting payment",
  paid: "Payment successful",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  expired: "Payment time expired",
  failed: "Failed / cancelled",
};

export function localizeHeroSlides(slides, locale) {
  if (normalizeLocale(locale) !== "en") return slides;
  return slides.map((slide, index) => ({ ...slide, ...(HERO_EN[index] || {}) }));
}

export function localizeFaqItems(items, locale) {
  if (normalizeLocale(locale) !== "en") return items;
  return items.map((item, index) => ({ ...item, ...(FAQ_EN[index] || {}) }));
}

export function localizedCategoryLabel(categoryId, locale, fallback = "Product") {
  if (normalizeLocale(locale) === "en") return CATEGORY_LABELS_EN[categoryId] || fallback;
  return null;
}

export function localizedBlogCategoryLabel(categoryId, locale, fallback = "Articles") {
  if (normalizeLocale(locale) === "en") return BLOG_CATEGORY_LABELS_EN[categoryId] || fallback;
  return null;
}

export function localizedOrderStatus(status, locale, fallback = "") {
  if (normalizeLocale(locale) === "en") return ORDER_STATUS_EN[status] || fallback || status;
  return null;
}

export function formatLocalizedDate(value, locale, options = {}) {
  if (!value) return "";
  let date;
  if (typeof value?.toDate === "function") date = value.toDate();
  else if (value instanceof Date) date = value;
  else date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString(normalizeLocale(locale) === "en" ? "en-US" : "id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    ...options,
  });
}

export function localizeLegacyUrl(value, locale) {
  const lang = normalizeLocale(locale);
  const raw = String(value || "").trim();
  if (!raw) return routePath(lang, "home");
  if (/^https?:\/\//i.test(raw)) return raw;

  const [rawPath, rawHash = ""] = raw.split("#", 2);
  const path = rawPath || "/";
  const alreadyLocalized = getLocaleFromPath(path);
  if (alreadyLocalized) return switchLocalePath(path, lang, rawHash ? `#${rawHash}` : "");

  let destination = routePath(lang, "home");
  let match;
  if ((match = path.match(/^\/produk\/(.+)$/)))
    destination = routePath(lang, "product", { id: decodeURIComponent(match[1]) });
  else if ((match = path.match(/^\/katalog(?:\/([^/]+))?$/)))
    destination = routePath(lang, "catalog", {
      categoryId: categoryIdFromSlug("id", match[1] || ""),
    });
  else if (path === "/ulasan") destination = routePath(lang, "reviews");
  else if (path === "/faq") destination = routePath(lang, "faq");
  else if ((match = path.match(/^\/blog\/kategori\/(.+)$/)))
    destination = routePath(lang, "blogCategory", {
      categoryId: blogCategoryIdFromSlug("id", match[1]),
    });
  else if ((match = path.match(/^\/blog\/(.+)$/)))
    destination = routePath(lang, "blogDetail", { blogId: decodeURIComponent(match[1]) });
  else if (path === "/blog") destination = routePath(lang, "blog");
  else if (path === "/kebijakan-privasi") destination = routePath(lang, "privacy");
  else if (path === "/syarat-ketentuan") destination = routePath(lang, "terms");
  else if (path === "/install") destination = routePath(lang, "install");
  else if (path && path !== "/")
    destination = `/${lang}${path.startsWith("/") ? path : `/${path}`}`;

  const internalHash = internalSectionId("id", rawHash);
  const localizedHash = internalHash ? localizedSectionHash(lang, internalHash) : "";
  return `${destination}${localizedHash ? `#${localizedHash}` : ""}`;
}
