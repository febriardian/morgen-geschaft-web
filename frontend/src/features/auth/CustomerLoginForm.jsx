import { ChevronRight, Clock3, Mail } from "lucide-react";
import { normalizeReferralCode } from "../../utils/referral.js";

export function CustomerLoginForm({
  loading,
  challenge,
  verifyCode,
  sendCode,
  firstRef,
  email,
  setEmail,
  error,
  featureFlags,
  showReferralInput,
  setShowReferralInput,
  setError,
  initialReferralCode,
  t,
  referralCode,
  setReferralCode,
  otpRef,
  code,
  setCode,
  message,
  resendSeconds,
  resetEmail,
}) {
  return (
    <form
      className="customer-login"
      noValidate
      aria-busy={loading}
      onSubmit={(event) => {
        event.preventDefault();
        if (!loading) void (challenge ? verifyCode() : sendCode());
      }}
    >
      <label className="customer-field customer-email-field" htmlFor="customer-email">
        <span>Email</span>
        <span className="customer-email-control">
          <Mail size={18} aria-hidden="true" />
          <input
            ref={firstRef}
            id="customer-email"
            className="customer-input"
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            value={email}
            disabled={Boolean(challenge) || loading}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="nama@email.com"
            aria-invalid={!challenge && Boolean(error)}
            aria-describedby={!challenge && error ? "customer-auth-error" : undefined}
          />
        </span>
      </label>

      {!challenge && featureFlags?.referral !== false && (
        <div className="customer-referral-box">
          <div className="customer-referral-heading">
            <button
              type="button"
              className="customer-text-button customer-referral-toggle"
              aria-expanded={showReferralInput}
              aria-controls="customer-referral-fields"
              disabled={loading}
              onClick={() => {
                setShowReferralInput((current) => !current);
                setError("");
              }}
            >
              <span>
                {initialReferralCode
                  ? t("Kode Undangan", "Invite Code")
                  : t("Punya Kode Referral?", "Have A Referral Code?")}
              </span>
              <ChevronRight size={15} aria-hidden="true" />
            </button>
          </div>
          {showReferralInput && (
            <div id="customer-referral-fields">
              <input
                className="customer-input customer-referral-input"
                value={referralCode}
                disabled={loading}
                onChange={(event) => setReferralCode(normalizeReferralCode(event.target.value))}
                maxLength={10}
                autoCapitalize="characters"
                aria-label={t("Kode referral teman", "Friend's referral code")}
                aria-describedby="customer-referral-hint"
                placeholder="MG4EF1CF80"
              />
              <small id="customer-referral-hint">
                {t("Opsional, Untuk Akun Baru.", "Optional, For New Accounts.")}
              </small>
            </div>
          )}
        </div>
      )}

      {challenge && (
        <>
          <label className="customer-field" htmlFor="customer-otp">
            <span>{t("Kode verifikasi", "Verification code")}</span>
            <input
              ref={otpRef}
              id="customer-otp"
              className="customer-input customer-otp"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              disabled={loading}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
              placeholder="000000"
              aria-invalid={Boolean(error)}
              aria-describedby={
                error ? "customer-auth-error" : message ? "customer-otp-message" : undefined
              }
            />
          </label>
          <div className="customer-otp-actions">
            <span>
              <Clock3 size={12} style={{ display: "inline", verticalAlign: -2, marginRight: 4 }} />
              {t("Berlaku 10 menit", "Valid for 10 minutes")}
            </span>
            <button
              type="button"
              className="customer-text-button"
              disabled={resendSeconds > 0 || loading}
              onClick={sendCode}
              style={{ opacity: resendSeconds > 0 ? 0.55 : 1 }}
            >
              {resendSeconds > 0
                ? t(`Kirim ulang ${resendSeconds}d`, `Resend in ${resendSeconds}s`)
                : t("Kirim ulang kode", "Resend code")}
            </button>
          </div>
        </>
      )}

      {message && (
        <p id="customer-otp-message" role="status" className="customer-feedback success">
          {message}
        </p>
      )}
      {error && (
        <p id="customer-auth-error" role="alert" className="customer-feedback error">
          {error}
        </p>
      )}

      <button type="submit" disabled={loading} className="customer-primary-button">
        {loading
          ? t("Memproses...", "Processing...")
          : challenge
            ? t("Verifikasi Dan Masuk", "Verify And Sign In")
            : t("Kirim Kode", "Send Code")}
        {!loading && <ChevronRight size={17} aria-hidden="true" />}
      </button>
      {challenge && (
        <button
          type="button"
          disabled={loading}
          onClick={resetEmail}
          className="customer-link-button"
        >
          {t("Gunakan Email Lain", "Use Another Email")}
        </button>
      )}
    </form>
  );
}
