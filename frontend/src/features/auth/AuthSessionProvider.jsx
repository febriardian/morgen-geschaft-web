import { createContext, lazy, Suspense, useContext } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";
import { useLocale } from "../../i18n/LocaleContext.jsx";
import { routePath } from "../../i18n/locale.js";

const AuthSessionContext = createContext(null);
const AdminWorkspace = lazy(() => import("../admin/AdminWorkspace.jsx"));

function SessionLoading() {
  const { t } = useLocale();
  return (
    <div className="auth-session-loading" role="status">
      {t("Memuat...", "Loading...")}
    </div>
  );
}

export function AuthSessionProvider({ children }) {
  const session = useAuth();
  const { locale } = useLocale();
  const location = useLocation();
  const adminPath = routePath(locale, "admin");

  if (!session.authChecked) return <SessionLoading />;
  if (session.user && location.pathname !== adminPath) {
    return <Navigate to={adminPath} replace state={null} />;
  }

  return (
    <AuthSessionContext.Provider value={session}>
      {session.user ? (
        <Suspense fallback={<SessionLoading />}>
          <AdminWorkspace />
        </Suspense>
      ) : children}
    </AuthSessionContext.Provider>
  );
}

export function useAuthSession() {
  const session = useContext(AuthSessionContext);
  if (!session) throw new Error("AuthSessionProvider is required.");
  return session;
}
