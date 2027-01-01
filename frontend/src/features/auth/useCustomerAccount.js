import { useCallback, useEffect, useRef, useState } from "react";
import {
  loadCustomerAccount,
  preloadCustomerAuth,
  requestCustomerOtp,
  verifyCustomerOtp,
} from "../../services/customerAuth.js";
import { copyTextWithFallback } from "../../utils/general.js";
import { isValidReferralCode, normalizeReferralCode } from "../../utils/referral.js";
import { useLocale } from "../../i18n/LocaleContext.jsx";
import { useModalAccessibility } from "../../hooks/useModalAccessibility.js";

const EMPTY_ADDRESS = Object.freeze({
  label: "",
  recipient: "",
  phone: "",
  address: "",
  areaId: "",
  areaName: "",
  originalAreaName: "",
});

function maskEmail(value) {
  const [name = "", domain = ""] = String(value || "").split("@");
  if (!domain) return value;
  const visible = name.slice(0, Math.min(2, name.length));
  return `${visible}${"•".repeat(Math.max(3, name.length - visible.length))}@${domain}`;
}

export function useCustomerAccount({
  customer,
  initialReferralCode,
  pageMode,
  open,
  onClose,
  onReferralHandled,
}) {
  const { locale, route, t } = useLocale();

  const [email, setEmail] = useState(customer?.email || "");

  const [challenge, setChallenge] = useState(null);

  const [code, setCode] = useState("");

  const [referralCode, setReferralCode] = useState(() =>
    normalizeReferralCode(initialReferralCode)
  );

  const [showReferralInput, setShowReferralInput] = useState(Boolean(initialReferralCode));

  const [account, setAccount] = useState(null);

  const [activeTab, setActiveTab] = useState("summary");

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [message, setMessage] = useState("");

  const [accountNotice, setAccountNotice] = useState("");

  const [resendSeconds, setResendSeconds] = useState(0);

  const [copiedKey, setCopiedKey] = useState("");

  const [addressEditor, setAddressEditor] = useState(null);

  const [addressForm, setAddressForm] = useState(EMPTY_ADDRESS);

  const [savingAddress, setSavingAddress] = useState(false);

  const firstRef = useRef(null);

  const otpRef = useRef(null);

  const isPage = pageMode || Boolean(account?.customer) || Boolean(customer?.uid);

  const dialogRef = useModalAccessibility({
    open,
    onClose,
    initialFocusRef: firstRef,
    modal: !isPage,
  });

  useEffect(() => {
    if (open && challenge) otpRef.current?.focus();
  }, [open, challenge]);

  useEffect(() => {
    if (!open) return;
    preloadCustomerAuth();
  }, [open]);

  const localError = useCallback(
    (value) => {
      const messageText = String(value || "");
      const known = {
        "Alamat email tidak valid.": "Invalid email address.",
        "Format kode referral tidak valid.": "Invalid referral code format.",
        "Kode referral tidak ditemukan.": "Referral code was not found.",
        "Kode referral tidak valid.": "Invalid referral code.",
        "Kode salah atau sudah tidak berlaku.": "The code is incorrect or no longer valid.",
        "Kode sudah kedaluwarsa. Minta kode baru.": "The code has expired. Request a new one.",
        "Kode belum dapat dikirim. Coba lagi sebentar.":
          "The code could not be sent. Try again shortly.",
        "Akun tidak dapat dimuat.": "The account could not be loaded.",
        "Alamat tidak dapat disimpan.": "The address could not be saved.",
      };
      return locale === "en" ? known[messageText] || messageText : messageText;
    },
    [locale]
  );

  const refreshAccount = useCallback(
    async ({ force = false } = {}) => {
      setLoading(true);
      setError("");
      try {
        setAccount(await loadCustomerAccount({ force }));
      } catch (refreshError) {
        setError(localError(refreshError.message));
      } finally {
        setLoading(false);
      }
    },
    [localError]
  );

  useEffect(() => {
    if (open && customer?.uid) void refreshAccount();
  }, [open, customer?.uid, refreshAccount]);

  useEffect(() => {
    if (!open) return;
    const nextCode = normalizeReferralCode(initialReferralCode);
    if (nextCode) {
      setReferralCode(nextCode);
      setShowReferralInput(true);
    }
    if (customer?.email) setEmail(customer.email);
  }, [customer?.email, initialReferralCode, open]);

  useEffect(() => {
    if (resendSeconds <= 0) return undefined;
    const timer = window.setInterval(() => {
      setResendSeconds((current) => Math.max(0, current - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendSeconds]);

  const sendCode = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedReferral = showReferralInput ? normalizeReferralCode(referralCode) : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError(t("Masukkan alamat email yang valid.", "Enter a valid email address."));
      return;
    }
    if (normalizedReferral && !isValidReferralCode(normalizedReferral)) {
      setError(
        t(
          "Kode referral harus terdiri dari 10 karakter, misalnya MG4EF1CF80.",
          "A referral code must contain 10 characters, for example MG4EF1CF80."
        )
      );
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");
    try {
      const result = await requestCustomerOtp(normalizedEmail, normalizedReferral);
      setEmail(normalizedEmail);
      setReferralCode(normalizedReferral);
      setChallenge(result);
      setCode("");
      setResendSeconds(60);
      setMessage(
        t(
          `Kode Dikirim Ke ${maskEmail(normalizedEmail)}.`,
          `Code Sent To ${maskEmail(normalizedEmail)}.`
        )
      );
    } catch (sendError) {
      setError(localError(sendError.message));
    } finally {
      setLoading(false);
    }
  };

  const verifyCode = async () => {
    if (!/^\d{6}$/.test(code)) {
      setError(t("Masukkan kode 6 digit.", "Enter the 6-digit code."));
      return;
    }
    setLoading(true);
    setError("");
    try {
      const result = await verifyCustomerOtp({ email, challengeId: challenge.challengeId, code });
      if (result.referralApplied) {
        setAccountNotice(
          t(
            "Kode referral berhasil diterapkan. Reward aktif setelah pesanan pertama memenuhi syarat.",
            "The referral code was applied. The reward activates after the first eligible order."
          )
        );
      } else if (
        referralCode &&
        ["existing_account", "already_bound"].includes(result.referralStatus)
      ) {
        setAccountNotice(
          t(
            "Kamu berhasil masuk. Kode undangan tidak diterapkan karena akun ini sudah terdaftar atau sudah terhubung ke referral lain.",
            "You are signed in. The invite code was not applied because this account already existed or was already linked to another referral."
          )
        );
      }
      onReferralHandled?.();
      setChallenge(null);
      setCode("");
      setResendSeconds(0);
      setActiveTab("summary");
      setAccount(await loadCustomerAccount());
    } catch (verifyError) {
      setError(localError(verifyError.message));
    } finally {
      setLoading(false);
    }
  };

  const resetEmail = () => {
    setChallenge(null);
    setCode("");
    setMessage("");
    setError("");
    setResendSeconds(0);
    window.setTimeout(() => firstRef.current?.focus(), 0);
  };

  const signOutCustomer = async () => {
    const { signOutAdmin } = await import("../../services/firebaseAuth.js");
    await signOutAdmin();
    setAccount(null);
    setChallenge(null);
    setCode("");
    setMessage("");
    setAccountNotice("");
    setActiveTab("summary");
  };

  const copyValue = async (value, key) => {
    if (!(await copyTextWithFallback(value))) return;
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(""), 1800);
  };
  return {
    locale,
    route,
    t,
    email,
    setEmail,
    challenge,
    code,
    setCode,
    referralCode,
    setReferralCode,
    showReferralInput,
    setShowReferralInput,
    account,
    setAccount,
    activeTab,
    setActiveTab,
    loading,
    error,
    setError,
    message,
    accountNotice,
    setAccountNotice,
    resendSeconds,
    copiedKey,
    addressEditor,
    setAddressEditor,
    addressForm,
    setAddressForm,
    savingAddress,
    setSavingAddress,
    firstRef,
    otpRef,
    isPage,
    dialogRef,
    localError,
    refreshAccount,
    sendCode,
    verifyCode,
    resetEmail,
    signOutCustomer,
    copyValue,
  };
}

export { EMPTY_ADDRESS };
