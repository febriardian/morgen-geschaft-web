import { useState, useEffect, useId } from "react";
import { Plus, ChevronRight, MessageCircle } from "lucide-react";
import { FaqPageView } from "./FaqPageView.jsx";
import { FAQ_ITEMS } from "../../config/constants.js";
import { useLocale } from "../../i18n/LocaleContext.jsx";
import { localizeFaqItems } from "../../i18n/locale.js";

export function FaqItem({ item, isOpen, onToggle }) {
  const answerId = useId();
  return (
    <div
      className={`premium-faq-item ${isOpen ? "is-open" : ""}`}
      style={{ borderBottom: "1px solid #E3DCC9" }}
    >
      <button
        type="button"
        id={`${answerId}-question`}
        onClick={onToggle}
        aria-controls={answerId}
        aria-expanded={isOpen}
        style={{
          width: "100%",
          textAlign: "left",
          padding: "18px 0",
          background: "none",
          border: "none",
          cursor: "pointer",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
        }}
      >
        <span
          className="premium-faq-question"
          style={{ fontFamily: "'Fraunces', serif", fontSize: "16px", color: "#162B45" }}
        >
          {item.q}
        </span>
        <span
          className="premium-faq-icon"
          style={{ flexShrink: 0, color: isOpen ? "#F59A1A" : "#6B6558" }}
        >
          <Plus size={16} />
        </span>
      </button>

      <div
        className="premium-faq-answer-wrap"
        id={answerId}
        role="region"
        aria-labelledby={`${answerId}-question`}
        hidden={!isOpen}
        style={{
          maxHeight: isOpen ? "none" : "0px",
          opacity: isOpen ? 1 : 0,
          transform: isOpen ? "translateY(0)" : "translateY(-6px)",
          overflow: "hidden",
        }}
      >
        <p
          style={{
            fontFamily: "'Work Sans', sans-serif",
            fontSize: "14px",
            color: "#6B6558",
            lineHeight: 1.7,
            paddingBottom: "18px",
            paddingRight: "24px",
          }}
        >
          {item.a}
        </p>
      </div>
    </div>
  );
}

export function FaqSection({ pageMode = false, onViewAll }) {
  const { locale } = useLocale();
  const faqItems = localizeFaqItems(FAQ_ITEMS, locale);
  const [openQuestion, setOpenQuestion] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("Semua");
  const allCategoryLabel = locale === "en" ? "All" : "Semua";
  const categories = [
    allCategoryLabel,
    ...Array.from(new Set(faqItems.map((item) => item.category).filter(Boolean))),
  ];
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredFaq = faqItems.filter((item) => {
    const categoryMatches = activeCategory === allCategoryLabel || item.category === activeCategory;
    const queryMatches =
      !normalizedQuery ||
      `${item.q} ${item.a} ${item.category || ""}`.toLowerCase().includes(normalizedQuery);
    return categoryMatches && queryMatches;
  });
  const visibleFaq = pageMode ? filteredFaq : faqItems.slice(0, 5);

  const resetFaq = () => {
    setSearchQuery("");
    setActiveCategory(allCategoryLabel);
    setOpenQuestion("");
  };

  useEffect(() => {
    setActiveCategory(allCategoryLabel);
    setOpenQuestion("");
  }, [allCategoryLabel]);

  const openGesa = () => {
    window.dispatchEvent(new CustomEvent("mg:open-gesa-chat"));
  };

  const questions = visibleFaq.map((item) => (
    <FaqItem
      key={item.q}
      item={item}
      isOpen={openQuestion === item.q}
      onToggle={() => setOpenQuestion(openQuestion === item.q ? "" : item.q)}
    />
  ));

  if (pageMode) {
    return (
      <FaqPageView
        items={faqItems}
        categories={categories}
        activeCategory={activeCategory}
        onCategoryChange={(category) => {
          setActiveCategory(category);
          setOpenQuestion("");
        }}
        query={searchQuery}
        onQueryChange={setSearchQuery}
        count={filteredFaq.length}
        onReset={resetFaq}
        onContact={openGesa}
      >
        {questions}
      </FaqPageView>
    );
  }

  return (
    <section
      id="faq"
      className="faq-home-section"
      style={{ borderBottom: "1px solid #E3DCC9", background: "#F6F1E7" }}
    >
      <div
        className="faq-section-inner"
        style={{
          maxWidth: "960px",
          margin: "0 auto",
          padding: "42px 32px 48px",
        }}
      >
        <div style={{ maxWidth: "680px", marginBottom: "22px" }}>
          <h2
            style={{
              fontFamily: "'Fraunces', serif",
              fontSize: "clamp(24px, 3vw, 32px)",
              lineHeight: 1.08,
              color: "#162B45",
              marginBottom: "10px",
            }}
          >
            Pertanyaan umum
          </h2>
        </div>

        <div className="faq-list">{questions}</div>

        {faqItems.length > 5 && (
          <div style={{ display: "flex", justifyContent: "center", marginTop: "22px" }}>
            <button
              type="button"
              onClick={onViewAll}
              className="faq-view-all-btn"
              style={{
                border: "1px solid #162B45",
                background: "transparent",
                color: "#162B45",
                borderRadius: "10px",
                minHeight: "42px",
                padding: "10px 17px",
                fontFamily: "'Work Sans', sans-serif",
                fontSize: "12px",
                fontWeight: 650,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "7px",
              }}
            >
              Lihat semua FAQ ({faqItems.length}) <ChevronRight size={15} />
            </button>
          </div>
        )}

        <div className="faq-help-row">
          <div className="faq-help-copy">
            <span className="faq-help-icon" aria-hidden="true">
              <MessageCircle size={22} />
            </span>
            <div>
              <p>{locale === "en" ? "Still need an answer?" : "Belum menemukan jawaban?"}</p>
              <span>{locale === "en" ? "Ask GESA." : "Tanyakan ke GESA."}</span>
            </div>
          </div>
          <button type="button" onClick={openGesa} className="faq-help-button">
            <MessageCircle size={17} aria-hidden="true" />
            {locale === "en" ? "Chat with GESA" : "Hubungi GESA"}
          </button>
        </div>
      </div>
    </section>
  );
}
