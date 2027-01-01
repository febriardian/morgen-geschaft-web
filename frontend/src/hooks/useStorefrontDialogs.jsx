import { createContext, useCallback, useContext, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { parseLocalizedPath, routePath } from "../i18n/locale.js";

const DialogContext = createContext(null);
const DIALOG_ROUTES = new Set(["account", "checkout", "admin"]);

function validBackground(value) {
  if (!value || typeof value.pathname !== "string") return null;
  const info = parseLocalizedPath(value.pathname);
  if (!info.locale || DIALOG_ROUTES.has(info.key) || ["legacy", "notFound"].includes(info.key))
    return null;
  return value;
}

export function StorefrontDialogProvider({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const info = parseLocalizedPath(location.pathname);
  const activeDialog = DIALOG_ROUTES.has(info.key) ? info.key : null;
  const returnLocation = activeDialog
    ? validBackground(location.state?.storefrontBackground)
    : null;
  const backgroundLocation = activeDialog === "account" ? returnLocation : null;

  const openDialog = useCallback(
    (key) => {
      if (!DIALOG_ROUTES.has(key) || activeDialog === key) return;
      const background = returnLocation || (activeDialog ? null : location);
      const index = window.history.state?.idx;
      navigate(routePath(info.locale || "id", key), {
        replace: Boolean(activeDialog),
        state: background
          ? {
              storefrontBackground: background,
              storefrontReturnIndex:
                location.state?.storefrontReturnIndex ?? (Number.isInteger(index) ? index : null),
            }
          : null,
      });
    },
    [activeDialog, returnLocation, info.locale, location, navigate]
  );

  const closeDialog = useCallback(() => {
    if (!activeDialog) return;
    const returnIndex = location.state?.storefrontReturnIndex;
    const currentIndex = window.history.state?.idx;
    if (
      returnLocation &&
      Number.isInteger(returnIndex) &&
      Number.isInteger(currentIndex) &&
      currentIndex > returnIndex
    ) {
      navigate(returnIndex - currentIndex);
      return;
    }
    navigate(returnLocation || routePath(info.locale || "id", "home"), { replace: true });
  }, [activeDialog, returnLocation, info.locale, location.state, navigate]);

  const enterAdmin = useCallback(() => {
    navigate(routePath(info.locale || "id", "admin"), { replace: true, state: null });
  }, [info.locale, navigate]);

  const value = useMemo(
    () => ({ activeDialog, backgroundLocation, openDialog, closeDialog, enterAdmin }),
    [activeDialog, backgroundLocation, openDialog, closeDialog, enterAdmin]
  );
  return <DialogContext.Provider value={value}>{children}</DialogContext.Provider>;
}

export function useStorefrontDialogs() {
  const context = useContext(DialogContext);
  if (!context) throw new Error("StorefrontDialogProvider is required.");
  return context;
}
