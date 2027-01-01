import { useState, useEffect, useCallback } from "react";
import { ChevronRight } from "lucide-react";
import { HERO_SLIDES } from "../../config/constants.js";
import { useLocale } from "../../i18n/LocaleContext.jsx";
import { localizeHeroSlides } from "../../i18n/locale.js";
import { getHeroVariant, trackHeroImpression } from "../../services/heroExperiment.js";

export function HeroSection({ onCatalogClick, experimentEnabled = true }) {
  const { locale } = useLocale();
  const heroSlides = localizeHeroSlides(HERO_SLIDES, locale);
  const [current, setCurrent] = useState(0);
  const [heroVariant, setHeroVariant] = useState(() =>
    experimentEnabled ? getHeroVariant() : "A"
  );

  useEffect(() => {
    if (!experimentEnabled) {
      setHeroVariant("A");
      return;
    }
    void trackHeroImpression(heroVariant);
  }, [heroVariant, experimentEnabled]);

  const goTo = useCallback((idx) => {
    setCurrent(idx);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((c) => (c + 1) % heroSlides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  return (
    <section
      className="hero-section"
      style={{
        position: "relative",
        height: "85vh",
        minHeight: "480px",
        overflow: "hidden",
        borderBottom: "1px solid #E3DCC9",
        background: "#F6F1E7",
      }}
    >
      {/* Keep each optimized image mounted so slide changes use the original,
          uninterrupted crossfade from Morgen 8(2). */}
      {heroSlides.map((slide, i) => (
        <picture key={slide.image}>
          <source
            type="image/webp"
            srcSet={`${slide.image640 || slide.image} 640w, ${slide.image960 || slide.image} 960w`}
            sizes="(max-width: 768px) 100vw, 55vw"
          />
          <img
            src={slide.image960 || slide.image}
            alt=""
            className={`hero-img${i === current ? " hero-img-active" : ""}`}
            width={slide.width}
            height={slide.height}
            loading="eager"
            decoding="async"
            fetchpriority={i === 0 ? "high" : "low"}
            style={{
              position: "absolute",
              top: 0,
              right: 0,
              width: "55%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center",
              opacity: i === current ? 1 : 0,
              transition: "opacity 1.1s cubic-bezier(0.4, 0, 0.2, 1)",
              willChange: "opacity",
            }}
          />
        </picture>
      ))}
      <div
        className="hero-overlay"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(90deg, #F6F1E7 42%, rgba(246,241,231,0.85) 58%, rgba(246,241,231,0) 100%)",
          zIndex: 1,
        }}
      />
      <div
        className="hero-content"
        style={{
          position: "relative",
          zIndex: 2,
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: "24px",
          padding: "0 48px",
          maxWidth: "640px",
        }}
      >
        {/* Text follows the same stacked crossfade as the reference hero. */}
        <div className="hero-copy-stage" style={{ position: "relative", width: "100%" }}>
          {heroSlides.map((slide, i) => (
            <div
              key={slide.image}
              style={{
                position: i === current ? "relative" : "absolute",
                top: 0,
                left: 0,
                right: 0,
                opacity: i === current ? 1 : 0,
                pointerEvents: i === current ? "auto" : "none",
                transition: "opacity 0.9s cubic-bezier(0.4, 0, 0.2, 1)",
              }}
            >
              <p
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: "11px",
                  color: "#173B5E",
                  letterSpacing: "0.1em",
                  margin: "0 0 14px",
                }}
              >
                {slide.label} · PRODUK ORIGINAL
              </p>
              <h1
                style={{
                  fontFamily: "'Fraunces', serif",
                  fontSize: "clamp(28px, 4vw, 52px)",
                  lineHeight: 1.08,
                  color: "#162B45",
                  margin: "0 0 4px",
                  maxWidth: locale === "en" && i === 0 ? "340px" : undefined,
                }}
              >
                {slide.headline}
              </h1>
              <h1
                style={{
                  fontFamily: "'Fraunces', serif",
                  fontSize: "clamp(28px, 4vw, 52px)",
                  lineHeight: 1.08,
                  color: "#173B5E",
                  margin: "0 0 16px",
                }}
              >
                {slide.accent}
              </h1>
              <p
                className="hero-subtext"
                style={{
                  fontSize: "15px",
                  color: "#6B6558",
                  lineHeight: 1.75,
                  maxWidth: "460px",
                  margin: 0,
                }}
              >
                {slide.subtext}
              </p>
            </div>
          ))}
        </div>
        <div
          className="hero-actions"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: "16px",
          }}
        >
          <button
            className="premium-primary-btn"
            onClick={onCatalogClick}
            style={{
              background: "#1F2E22",
              color: "#F6F1E7",
              fontFamily: "'Work Sans', sans-serif",
              fontWeight: 600,
              fontSize: "14px",
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "14px 28px",
              border: "none",
              cursor: "pointer",
            }}
          >
            {heroVariant === "B"
              ? locale === "en"
                ? "Choose Products"
                : "Pilih Produk"
              : locale === "en"
                ? "View Catalog"
                : "Lihat Katalog"}
            <ChevronRight size={16} />
          </button>
          {/* Slide dots — sejajar dengan tombol */}
          <div className="hero-dots" style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            {heroSlides.map((_, i) => (
              <button
                key={i}
                className="premium-hero-dot"
                onClick={() => goTo(i)}
                style={{
                  width: i === current ? "28px" : "8px",
                  height: "8px",
                  borderRadius: "4px",
                  background: i === current ? "#1F2E22" : "#C9C2AD",
                  border: "none",
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                  padding: 0,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
