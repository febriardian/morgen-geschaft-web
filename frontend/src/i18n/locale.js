// Public locale API. Keep existing imports stable while implementations stay focused.
export {
  SUPPORTED_LOCALES,
  DEFAULT_LOCALE,
  LOCALE_STORAGE_KEY,
  normalizeLocale,
  getStoredLocale,
  getLocaleFromPath,
  categorySlug,
  categoryIdFromSlug,
  blogCategorySlug,
  blogCategoryIdFromSlug,
  localizedSectionHash,
  internalSectionId,
  routePath,
  parseLocalizedPath,
  switchLocalePath,
} from "./localeRouting.js";
export { localizeRecord, rawRecord } from "./localeRecords.js";
export { UI_COPY, translateUiText } from "./localeUiText.js";
export {
  localizeHeroSlides,
  localizeFaqItems,
  localizedCategoryLabel,
  localizedBlogCategoryLabel,
  localizedOrderStatus,
  formatLocalizedDate,
  localizeLegacyUrl,
} from "./localeContent.js";
