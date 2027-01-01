import { useState } from "react";
import { LogOut } from "lucide-react";
import { LanguageSwitcher } from "../../components/shared/LanguageSwitcher.jsx";
import { useProducts, useCoupons } from "../../hooks/useFirestoreData.js";
import { useLocale } from "../../i18n/LocaleContext.jsx";
import { signOutAdmin } from "../../services/firebaseAuth.js";
import { APP_GLOBAL_STYLES } from "../../styles/appStyles.js";
import { AdminPanel } from "./AdminPanel.jsx";
import "./AdminWorkspace.css";

export default function AdminWorkspace() {
  const { products } = useProducts();
  const coupons = useCoupons();
  const { t } = useLocale();
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState("");

  const handleSignOut = async () => {
    setSigningOut(true);
    setError("");
    try {
      await signOutAdmin();
    } catch {
      setError(t("Gagal keluar. Coba lagi.", "Could not sign out. Try again."));
      setSigningOut(false);
    }
  };

  return (
    <div className="admin-workspace-page">
      <style>{APP_GLOBAL_STYLES}</style>
      <header className="admin-shell-header">
        <div className="admin-shell-brand">
          <img src="/photos/logo 512.webp" alt="" width="38" height="38" />
          <span>Morgen Geschäft</span>
        </div>
        <div className="admin-shell-actions">
          <LanguageSwitcher />
          <button type="button" onClick={handleSignOut} disabled={signingOut}>
            <span>
              <LogOut size={12} aria-hidden="true" />
              {signingOut ? t("Keluar...", "Signing out...") : t("Keluar", "Sign out")}
            </span>
          </button>
        </div>
      </header>
      {error && <p className="admin-signout-error" role="alert">{error}</p>}
      <AdminPanel products={products} coupons={coupons} />
    </div>
  );
}
