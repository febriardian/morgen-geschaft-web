import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { useLocale } from "../../i18n/LocaleContext.jsx";
import { routePath } from "../../i18n/locale.js";
import { LanguageSwitcher } from "../shared/LanguageSwitcher.jsx";
import "./FlowPage.css";

export function FlowPage({ children, label, onBack, className = "", backDisabled = false, backPlacement = "top" }) {
  const { locale, changeLocale } = useLocale();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const returnAction = (
    <div className="flow-page-return">
      <button type="button" onClick={onBack} disabled={backDisabled}>
        <ArrowLeft size={16} aria-hidden="true" />
        {locale === "en" ? "Back to shop" : "Kembali ke toko"}
      </button>
    </div>
  );

  return (
    <div className={`flow-page ${className}`}>
      <header className="flow-page-header">
        <a className="flow-brand" href={routePath(locale || "id", "home")}>
          <img src="/photos/logo 512.webp" alt="" width="38" height="38" />
          <span>Morgen Geschäft</span>
        </a>
        {label && <span className="flow-page-label">{label}</span>}
        {changeLocale && <LanguageSwitcher />}
      </header>
      {backPlacement === "top" && returnAction}
      <main className="flow-page-content">
        {children}
        {backPlacement === "bottom" && returnAction}
      </main>
    </div>
  );
}
