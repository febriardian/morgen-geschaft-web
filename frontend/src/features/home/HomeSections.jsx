import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ShoppingBag, ChevronRight, Check } from "lucide-react";

import { formatIDR } from "../../utils/general.js";
import { captureReturnContext } from "../../utils/navigation.js";
import { useLocale } from "../../i18n/LocaleContext.jsx";

// ---------- Promo card ----------

function PromoCard({ coupon, index = 0 }) {
  const { locale } = useLocale();
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(coupon.code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="promo-card-soft promo-card-animated"
      style={{
        "--promo-delay": `${Math.min(index, 8) * 90}ms`,
        border: "1.5px dashed #C9C2AD",
        background: "#fff",
        overflow: "hidden",
        position: "relative",
      }}
    >
      {/* Top accent bar */}
      <div style={{ height: "4px", background: "linear-gradient(90deg, #1F2E22, #4C6354)" }} />

      <div style={{ padding: "20px 20px 16px" }}>
        {/* Badge */}
        <div
          style={{
            display: "inline-block",
            background: "#1F2E22",
            color: "#F6F1E7",
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: "18px",
            fontWeight: 700,
            padding: "4px 12px",
            marginBottom: "14px",
            letterSpacing: "0.02em",
          }}
        >
          {coupon.label}
        </div>

        <p
          style={{
            fontFamily: "'Fraunces', serif",
            fontSize: "15px",
            color: "#162B45",
            marginBottom: "6px",
            lineHeight: 1.4,
          }}
        >
          {coupon.desc}
        </p>
        {coupon.minOrder > 0 && (
          <p
            style={{
              fontFamily: "'Work Sans', sans-serif",
              fontSize: "11px",
              color: "#A39E8E",
              marginBottom: "14px",
            }}
          >
            Min. belanja {formatIDR(coupon.minOrder)}
          </p>
        )}
        {coupon.minOrder === 0 && (
          <p
            style={{
              fontFamily: "'Work Sans', sans-serif",
              fontSize: "11px",
              color: "#4C6354",
              marginBottom: coupon.expiresAt || coupon.singleUse ? "6px" : "14px",
            }}
          >
            Tanpa minimum belanja
          </p>
        )}
        {coupon.expiresAt && (
          <p
            style={{
              fontFamily: "'Work Sans', sans-serif",
              fontSize: "11px",
              color: new Date(coupon.expiresAt) < new Date() ? "#C97B5E" : "#6B6558",
              marginBottom: coupon.singleUse ? "6px" : "14px",
            }}
          >
            {new Date(coupon.expiresAt) < new Date()
              ? "⚠ Sudah kedaluwarsa"
              : `Berlaku s/d ${new Date(coupon.expiresAt).toLocaleDateString(locale === "en" ? "en-GB" : "id-ID", { day: "numeric", month: "short", year: "numeric" })}`}
          </p>
        )}
        {coupon.singleUse && (
          <p
            style={{
              fontFamily: "'Work Sans', sans-serif",
              fontSize: "11px",
              color: "#4C6354",
              marginBottom: "14px",
            }}
          >
            ✦ Hanya 1× per pelanggan
          </p>
        )}

        {/* Kode kupon */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div
            style={{
              flex: 1,
              minWidth: 0,
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "14px",
              fontWeight: 600,
              color: "#1F2E22",
              padding: "10px 14px",
              background: "#F6F1E7",
              letterSpacing: "0.08em",
              border: "1px solid #E3DCC9",
              borderRadius: "10px",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {coupon.code}
          </div>
          <button
            onClick={copy}
            style={{
              background: copied ? "#4C6354" : "#1F2E22",
              color: "#F6F1E7",
              border: "1px solid transparent",
              fontFamily: "'Work Sans', sans-serif",
              fontSize: "12px",
              fontWeight: 600,
              padding: "10px 14px",
              cursor: "pointer",
              transition: "background 0.2s, transform 0.18s ease, box-shadow 0.18s ease",
              borderRadius: "10px",
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "5px",
              minWidth: "86px",
              boxShadow: "0 8px 18px rgba(31,46,34,.10)",
            }}
          >
            {copied ? (
              <>
                <Check size={12} /> Disalin!
              </>
            ) : (
              <>
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <rect x="9" y="9" width="13" height="13" rx="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                Salin
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------- Android APK Download Banner ----------

function InstallAppBanner() {
  const navigate = useNavigate();
  const location = useLocation();
  const { route } = useLocale();

  return (
    <section
      id="install-app"
      style={{ borderBottom: "1px solid #E3DCC9", background: "#F6F1E7", padding: "28px 32px" }}
    >
      <div
        className="install-premium-card install-strip-card"
        style={{
          maxWidth: "1080px",
          margin: "0 auto",
          padding: "22px 24px",
          background:
            "linear-gradient(135deg, rgba(255,255,255,.78) 0%, rgba(241,234,220,.92) 100%)",
          border: "1px solid rgba(245,154,26,.22)",
          boxShadow: "0 18px 44px rgba(22,43,69,.055)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "22px",
          flexWrap: "wrap",
        }}
      >
        <div
          className="install-strip-copy-wrap"
          style={{ display: "flex", alignItems: "center", gap: "16px", flex: 1, minWidth: "260px" }}
        >
          <div
            className="install-strip-logo"
            style={{
              width: "50px",
              height: "50px",
              borderRadius: "16px",
              background: "#F6F1E7",
              border: "1px solid rgba(245,154,26,.28)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              boxShadow: "0 10px 24px rgba(22,43,69,.07)",
            }}
          >
            <img
              src="/photos/logo-512.webp"
              alt=""
              style={{ width: "31px", height: "31px", objectFit: "contain" }}
            />
          </div>

          <div className="install-strip-text">
            <h3
              style={{
                fontFamily: "'Fraunces', serif",
                fontSize: "clamp(18px, 2vw, 23px)",
                color: "#162B45",
                marginBottom: "5px",
              }}
            >
              Morgen Geschäft untuk Android
            </h3>
            <p
              style={{
                fontFamily: "'Work Sans', sans-serif",
                fontSize: "13px",
                color: "#6B6558",
                lineHeight: 1.6,
                maxWidth: "520px",
              }}
            >
              Buka katalog dan cek pesanan dari ponselmu.
            </p>
          </div>
        </div>

        <button
          className="premium-primary-btn install-strip-button"
          onClick={() => navigate(route("install"), { state: captureReturnContext(location) })}
          style={{
            background: "#1F2E22",
            color: "#F6F1E7",
            fontFamily: "'Work Sans', sans-serif",
            fontSize: "13px",
            fontWeight: 600,
            padding: "12px 22px",
            border: "none",
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: "7px",
            flexShrink: 0,
          }}
        >
          <ShoppingBag size={14} /> Unduh APK <ChevronRight size={15} />
        </button>
      </div>
    </section>
  );
}

// ---------- Push Notification Subscription Banner ----------

export { PromoCard, InstallAppBanner };

export { MarketplaceBanner } from "./MarketplaceBanner.jsx";

export { FaqItem, FaqSection } from "./FaqSection.jsx";

export { HeroSection } from "./HeroSection.jsx";

export { PushSubscriptionBanner } from "./PushSubscriptionBanner.jsx";
