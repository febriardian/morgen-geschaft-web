export const SUPPORTED_LOCALES = ["id", "en"];
export const DEFAULT_LOCALE = "id";
export const LOCALE_STORAGE_KEY = "mg_locale";

const ROUTE_SEGMENTS = {
  id: {
    product: "produk",
    catalog: "katalog",
    reviews: "ulasan",
    faq: "faq",
    skinQuiz: "kuis-tipe-kulit",
    blog: "artikel",
    blogCategory: "kategori",
    privacy: "kebijakan-privasi",
    terms: "syarat-ketentuan",
    install: "install",
    account: "akun",
    checkout: "checkout",
    admin: "admin",
  },
  en: {
    product: "product",
    catalog: "catalog",
    reviews: "reviews",
    faq: "faq",
    skinQuiz: "skin-type-quiz",
    blog: "articles",
    blogCategory: "category",
    privacy: "privacy-policy",
    terms: "terms-and-conditions",
    install: "install",
    account: "account",
    checkout: "checkout",
    admin: "admin",
  },
};

const CATEGORY_SLUGS = {
  id: {
    semua: "",
    facewash: "face-wash",
    bodywash: "body-wash",
    sunscreen: "sunscreen",
    serum: "serum",
    bundle: "bundle",
  },
  en: {
    semua: "",
    facewash: "face-wash",
    bodywash: "body-wash",
    sunscreen: "sunscreen",
    serum: "serum",
    bundle: "bundles",
  },
};

const BLOG_CATEGORY_SLUGS = {
  id: {
    "panduan-skincare": "panduan-skincare",
    "bahan-aktif": "bahan-aktif",
    "perawatan-harian": "perawatan-harian",
    "berita-produk": "berita-produk",
  },
  en: {
    "panduan-skincare": "skincare-guides",
    "bahan-aktif": "active-ingredients",
    "perawatan-harian": "daily-care",
    "berita-produk": "product-news",
  },
};

const SECTION_HASHES = {
  id: {
    katalog: "katalog",
    promo: "promo",
    tentang: "tentang",
    lacak: "lacak",
    faq: "faq",
    blog: "artikel",
    kontak: "kontak",
  },
  en: {
    katalog: "catalog",
    promo: "promotions",
    tentang: "about",
    lacak: "track-order",
    faq: "faq",
    blog: "articles",
    kontak: "contact",
  },
};

export function normalizeLocale(value) {
  const locale = String(value || "").toLowerCase();
  return SUPPORTED_LOCALES.includes(locale) ? locale : DEFAULT_LOCALE;
}

export function getStoredLocale() {
  if (typeof window === "undefined") return DEFAULT_LOCALE;
  try {
    return normalizeLocale(window.localStorage.getItem(LOCALE_STORAGE_KEY));
  } catch {
    return DEFAULT_LOCALE;
  }
}

export function getLocaleFromPath(pathname) {
  const first = String(pathname || "/")
    .split("/")
    .filter(Boolean)[0];
  return SUPPORTED_LOCALES.includes(first) ? first : null;
}

export function categorySlug(locale, categoryId) {
  return (
    CATEGORY_SLUGS[normalizeLocale(locale)]?.[categoryId] ?? CATEGORY_SLUGS.id[categoryId] ?? ""
  );
}

export function categoryIdFromSlug(locale, slug) {
  const normalized = decodeURIComponent(String(slug || "")).replace(/^\/+|\/+$/g, "");
  const table = CATEGORY_SLUGS[normalizeLocale(locale)] || CATEGORY_SLUGS.id;
  return Object.entries(table).find(([, value]) => value === normalized)?.[0] || "semua";
}

export function blogCategorySlug(locale, categoryId) {
  return (
    BLOG_CATEGORY_SLUGS[normalizeLocale(locale)]?.[categoryId] ??
    BLOG_CATEGORY_SLUGS.id[categoryId] ??
    categoryId
  );
}

export function blogCategoryIdFromSlug(locale, slug) {
  const normalized = decodeURIComponent(String(slug || "")).replace(/^\/+|\/+$/g, "");
  const table = BLOG_CATEGORY_SLUGS[normalizeLocale(locale)] || BLOG_CATEGORY_SLUGS.id;
  return (
    Object.entries(table).find(([, value]) => value === normalized)?.[0] || normalized || "semua"
  );
}

export function localizedSectionHash(locale, internalSectionId) {
  return SECTION_HASHES[normalizeLocale(locale)]?.[internalSectionId] || internalSectionId;
}

export function internalSectionId(locale, localizedHash) {
  const hash = decodeURIComponent(String(localizedHash || "")).replace(/^#/, "");
  if (!hash) return "";
  const table = SECTION_HASHES[normalizeLocale(locale)] || SECTION_HASHES.id;
  return Object.entries(table).find(([, value]) => value === hash)?.[0] || hash;
}

export function routePath(locale, routeKey, params = {}) {
  const lang = normalizeLocale(locale);
  const segments = ROUTE_SEGMENTS[lang];
  const prefix = `/${lang}`;

  switch (routeKey) {
    case "home":
      return prefix;
    case "account":
    case "checkout":
    case "admin":
      return `${prefix}/${segments[routeKey]}`;
    case "product":
      return `${prefix}/${segments.product}/${encodeURIComponent(params.id || "")}`;
    case "catalog": {
      const slug = params.categoryId ? categorySlug(lang, params.categoryId) : "";
      return slug ? `${prefix}/${segments.catalog}/${slug}` : `${prefix}/${segments.catalog}`;
    }
    case "reviews":
      return `${prefix}/${segments.reviews}`;
    case "faq":
      return `${prefix}/${segments.faq}`;
    case "skinQuiz":
      return `${prefix}/${segments.skinQuiz}`;
    case "blog":
      return `${prefix}/${segments.blog}`;
    case "blogCategory":
      return `${prefix}/${segments.blog}/${segments.blogCategory}/${blogCategorySlug(lang, params.categoryId || "semua")}`;
    case "blogDetail":
      return `${prefix}/${segments.blog}/${encodeURIComponent(params.blogId || "")}`;
    case "privacy":
      return `${prefix}/${segments.privacy}`;
    case "terms":
      return `${prefix}/${segments.terms}`;
    case "install":
      return `${prefix}/${segments.install}`;
    default:
      return prefix;
  }
}

export function parseLocalizedPath(pathname) {
  const clean = `/${String(pathname || "/").replace(/^\/+|\/+$/g, "")}`;
  const parts = clean.split("/").filter(Boolean);
  const locale = SUPPORTED_LOCALES.includes(parts[0]) ? parts[0] : null;
  if (!locale) return { locale: null, key: "legacy", params: {}, pathname: clean };

  const segments = ROUTE_SEGMENTS[locale];
  const rest = parts.slice(1);
  if (rest.length === 0) return { locale, key: "home", params: {} };
  for (const key of ["account", "checkout", "admin"]) {
    if (rest.length === 1 && rest[0] === segments[key]) return { locale, key, params: {} };
  }

  if (rest[0] === segments.product && rest[1]) {
    return { locale, key: "product", params: { id: decodeURIComponent(rest.slice(1).join("/")) } };
  }
  if (rest[0] === segments.catalog) {
    return {
      locale,
      key: "catalog",
      params: { categoryId: categoryIdFromSlug(locale, rest[1] || "") },
    };
  }
  if (rest[0] === segments.reviews) return { locale, key: "reviews", params: {} };
  if (rest[0] === segments.faq) return { locale, key: "faq", params: {} };
  if (rest[0] === segments.skinQuiz) return { locale, key: "skinQuiz", params: {} };
  if (rest[0] === segments.blog) {
    if (rest[1] === segments.blogCategory && rest[2]) {
      return {
        locale,
        key: "blogCategory",
        params: { categoryId: blogCategoryIdFromSlug(locale, rest[2]) },
      };
    }
    if (rest[1]) {
      return {
        locale,
        key: "blogDetail",
        params: { blogId: decodeURIComponent(rest.slice(1).join("/")) },
      };
    }
    return { locale, key: "blog", params: {} };
  }
  if (rest[0] === segments.privacy) return { locale, key: "privacy", params: {} };
  if (rest[0] === segments.terms) return { locale, key: "terms", params: {} };
  if (rest[0] === segments.install) return { locale, key: "install", params: {} };
  return { locale, key: "notFound", params: {} };
}

export function switchLocalePath(pathname, targetLocale, hash = "") {
  const target = normalizeLocale(targetLocale);
  const info = parseLocalizedPath(pathname);
  let nextPath;

  if (!info.locale || info.key === "legacy" || info.key === "notFound") {
    const stripped = String(pathname || "/").replace(/^\/(id|en)(?=\/|$)/, "");
    nextPath =
      stripped === "/"
        ? routePath(target, "home")
        : `/${target}${stripped.startsWith("/") ? stripped : `/${stripped}`}`;
  } else {
    nextPath = routePath(target, info.key, info.params);
  }

  const currentLocale = info.locale || DEFAULT_LOCALE;
  const currentInternalHash = internalSectionId(currentLocale, hash);
  const nextHash = currentInternalHash
    ? `#${localizedSectionHash(target, currentInternalHash)}`
    : "";
  return `${nextPath}${nextHash}`;
}
