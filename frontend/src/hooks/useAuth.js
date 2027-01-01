// hooks/useAuth.js
// Extracted from App.jsx — manages Firebase Auth state for admin users.

import { useState, useEffect } from "react";

export function useAuth() {
  const [user, setUser] = useState(null);
  const [customer, setCustomer] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    let active = true;
    let unsubAuth = () => {};
    let authRevision = 0;

    const startAuthMonitor = async () => {
      try {
        const { subscribeToAdminAuth } = await import("../services/firebaseAuth.js");

        if (!active) return;

        unsubAuth = subscribeToAdminAuth(async (fbUser) => {
          const revision = ++authRevision;
          if (!active) return;
          if (!fbUser) {
            setUser(null);
            setCustomer(null);
            setAuthChecked(true);
            return;
          }

          try {
            // The sign-in/restore flow already provides a valid token. Forcing a
            // refresh here caused two extra network round trips on every reload.
            const tokenResult = await fbUser.getIdTokenResult();
            const claims = tokenResult?.claims || {};
            const isAdmin = claims.admin === true;
            const hasVerifiedEmail = fbUser.emailVerified === true;
            const requiresAdminMfa = import.meta.env.VITE_REQUIRE_ADMIN_MFA === "true";
            const hasSecondFactor = Boolean(claims.firebase?.sign_in_second_factor);
            // Verifikasi email tetap wajib selama rollout, meskipun pemaksaan
            // TOTP belum dinyalakan. Akun lama tidak boleh langsung membuka
            // dashboard ketika sesi browser dipulihkan.
            const allowed = isAdmin && hasVerifiedEmail && (!requiresAdminMfa || hasSecondFactor);
            const isCustomer = claims.customer === true && !isAdmin;
            if (active && revision === authRevision) {
              setUser(allowed ? (fbUser.email || "Admin") : null);
              setCustomer(isCustomer
                ? { uid: fbUser.uid, email: fbUser.email || "" }
                : null);
            }
            if (active && revision === authRevision && isCustomer) {
              void import("../services/customerAuth.js")
                .then(({ loadCustomerAccount }) => loadCustomerAccount())
                .catch(() => {});
            }
          } catch (err) {
            console.error("Gagal memverifikasi role admin:", err);
            if (active && revision === authRevision) {
              setUser(null);
              setCustomer(null);
            }
          } finally {
            if (active && revision === authRevision) setAuthChecked(true);
          }
        });
      } catch (err) {
        console.error("Gagal memuat Firebase Auth:", err);
        if (active) setAuthChecked(true);
      }
    };

    void startAuthMonitor();

    return () => {
      active = false;
      unsubAuth();
    };
  }, []);

  return { user, customer, authChecked };
}
