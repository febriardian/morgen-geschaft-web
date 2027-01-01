import { ArrowUpRight, MessageCircle, RotateCcw, Search, X } from "lucide-react";
import { useLocale } from "../../i18n/LocaleContext.jsx";
import "./FaqPageView.css";

export function FaqPageView({
  items,
  categories,
  activeCategory,
  onCategoryChange,
  query,
  onQueryChange,
  count,
  onReset,
  onContact,
  children,
}) {
  const { t } = useLocale();
  const filtered = Boolean(query.trim()) || activeCategory !== categories[0];

  return (
    <section id="faq" className="faq-page-section">
      <div className="faq-page-layout">
        <aside className="faq-page-sidebar">
          <h1>{t("Pusat Bantuan", "Help Center")}</h1>
          <nav className="faq-topics" aria-label={t("Topik Bantuan", "Help Topics")}>
            {categories.map((category, index) => (
              <button
                key={category}
                type="button"
                aria-pressed={activeCategory === category}
                onClick={() => onCategoryChange(category)}
              >
                <span>{category}</span>
                <small>
                  {index === 0
                    ? items.length
                    : items.filter((item) => item.category === category).length}
                </small>
              </button>
            ))}
          </nav>
          <div className="faq-direct-contact">
            <MessageCircle size={20} aria-hidden="true" />
            <p>{t("Masih Ada Pertanyaan?", "Still Have A Question?")}</p>
            <button type="button" onClick={onContact}>
              {t("Tanya GESA", "Ask GESA")} <ArrowUpRight size={16} aria-hidden="true" />
            </button>
          </div>
        </aside>

        <div className="faq-page-content">
          <div className="faq-search-field">
            <Search size={19} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder={t("Cari Pertanyaan...", "Search Questions...")}
              aria-label={t("Cari Pertanyaan", "Search Questions")}
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange("")}
                aria-label={t("Hapus Pencarian", "Clear Search")}
              >
                <X size={17} aria-hidden="true" />
              </button>
            )}
          </div>
          <header className="faq-list-heading">
            <h2>
              {activeCategory === categories[0]
                ? t("Semua Pertanyaan", "All Questions")
                : activeCategory}
            </h2>
            <span role="status">
              {t(`${count} Pertanyaan`, `${count} ${count === 1 ? "Question" : "Questions"}`)}
            </span>
          </header>
          {count > 0 ? (
            <div className="faq-list faq-page-list">{children}</div>
          ) : (
            <div className="faq-search-empty">
              <Search size={25} aria-hidden="true" />
              <h3>{t("Pertanyaan Tidak Ditemukan", "No Questions Found")}</h3>
              <p>{t("Coba Kata Kunci Lain.", "Try Another Search.")}</p>
            </div>
          )}
          {filtered && (
            <button type="button" className="faq-reset" onClick={onReset}>
              <RotateCcw size={14} aria-hidden="true" />
              {t("Reset Filter", "Reset Filters")}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
