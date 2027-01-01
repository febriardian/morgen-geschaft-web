import { useNavigate, useLocation } from "react-router-dom";
import { Leaf, ChevronRight, Download, ShoppingBag, Heart, Search } from "lucide-react";
import { SimpleBackHeader } from "../components/shared/Transitions.jsx";
import { usePageMeta } from "../hooks/usePageMeta.js";
import { returnToCapturedContext } from "../utils/navigation.js";
import { useLocale } from "../i18n/LocaleContext.jsx";
import { LanguageSwitcher } from "../components/shared/LanguageSwitcher.jsx";
import "./InstallPage.css";

// ---------- Main app ----------

// ---------- Halaman Kebijakan Privasi ----------

// ---------- Halaman Syarat & Ketentuan ----------

// ---------- Halaman 404 ----------

// ---------- Install / Download Page ----------

const ANDROID_APK_URL = "/download/morgen-geschaft-v1.0.0.apk";

export function InstallPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, route } = useLocale();
  usePageMeta(
    t("Aplikasi Android", "Android App"),
    t("Unduh APK Android Morgen Gesch\u00e4ft.", "Download the Morgen Gesch\u00e4ft Android APK.")
  );

  const handleBackFromInstall = () => {
    returnToCapturedContext(navigate, location.state, "install-app");
  };

  return (
    <div className="install-page">
      <SimpleBackHeader onBack={handleBackFromInstall} />
      <main className="install-page-layout">
        <section className="install-page-copy" aria-labelledby="install-title">
          <div className="install-app-identity">
            <img src="/photos/logo-512.webp" alt="" width="56" height="56" />
            <span>
              Android <span aria-hidden="true">/</span> v1.0.0
            </span>
          </div>
          <h1 id="install-title">
            Morgen Geschäft<span>{t("Untuk Android", "For Android")}</span>
          </h1>
          <p>
            {t(
              "Buka Katalog Dan Cek Pesanan Dari Ponselmu.",
              "Browse Products And Check Orders On Your Phone."
            )}
          </p>
          <div className="install-page-actions">
            <a className="install-download-link" href={ANDROID_APK_URL}>
              <Download size={18} aria-hidden="true" />
              {t("Unduh APK", "Download APK")}
            </a>
            <button
              type="button"
              className="install-catalog-link"
              onClick={() =>
                navigate(route("home"), {
                  state: { restoreSection: "katalog", returnTransition: "home" },
                })
              }
            >
              {t("Buka Katalog", "Browse Catalog")}
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
          <section className="install-steps" aria-labelledby="install-steps-title">
            <h2 id="install-steps-title">{t("Cara Pasang", "How To Install")}</h2>
            <ol>
              <li>{t("Unduh File APK.", "Download The APK File.")}</li>
              <li>{t("Buka File Di Folder Unduhan.", "Open It In Your Downloads Folder.")}</li>
              <li>
                {t("Ikuti Petunjuk Pemasangan Android.", "Follow The Android Installation Steps.")}
              </li>
            </ol>
          </section>
        </section>

        <div className="install-device-stage" aria-hidden="true">
          <div className="install-device">
            <div className="install-device-speaker" />
            <div className="install-device-screen">
              <div className="install-device-brand">
                <img src="/photos/logo-512.webp" alt="" width="32" height="32" />
                <span>Morgen Geschäft</span>
              </div>
              <div className="install-device-heading">
                <span>{t("Katalog", "Catalog")}</span>
                <Search size={16} />
              </div>
              <div className="install-device-products">
                <img src="/hero/product-6-640.webp" alt="" decoding="async" />
                <img src="/hero/product-55-640.webp" alt="" decoding="async" />
                <img src="/hero/product-80-640.webp" alt="" decoding="async" />
              </div>
              <div className="install-device-nav">
                <ShoppingBag size={18} />
                <span>{t("Katalog", "Catalog")}</span>
                <Heart size={18} />
              </div>
            </div>
            <div className="install-device-handle" />
          </div>
        </div>
      </main>
    </div>
  );
}

export function NotFoundPage() {
  const navigate = useNavigate();
  const { locale, route } = useLocale();
  usePageMeta(
    locale === "en" ? "Page Not Found" : "Halaman Tidak Ditemukan",
    locale === "en"
      ? "The page you are looking for could not be found."
      : "Halaman yang kamu cari tidak ditemukan."
  );
  return (
    <div
      style={{
        fontFamily: "'Work Sans', sans-serif",
        background: "#F6F1E7",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div style={{ display: "flex", justifyContent: "flex-end", padding: "18px 24px" }}>
        <LanguageSwitcher />
      </div>
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "40px 20px",
          textAlign: "center",
        }}
      >
        <Leaf size={48} color="#C9C2AD" strokeWidth={1.2} style={{ marginBottom: "20px" }} />
        <h1
          style={{
            fontFamily: "'Fraunces', serif",
            fontSize: "48px",
            color: "#162B45",
            marginBottom: "8px",
          }}
        >
          404
        </h1>
        <p style={{ fontSize: "16px", color: "#6B6558", marginBottom: "24px" }}>
          Halaman yang kamu cari tidak ditemukan.
        </p>
        <button
          onClick={() => navigate(route("home"))}
          style={{
            background: "#1F2E22",
            color: "#F6F1E7",
            fontFamily: "'Work Sans', sans-serif",
            fontWeight: 600,
            fontSize: "14px",
            padding: "12px 28px",
            border: "none",
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
          }}
        >
          <ChevronRight size={16} style={{ transform: "rotate(180deg)" }} /> Kembali ke Beranda
        </button>
      </div>
    </div>
  );
}

export { PrivacyPage } from "./PrivacyPage.jsx";

export { TermsPage } from "./TermsPage.jsx";
