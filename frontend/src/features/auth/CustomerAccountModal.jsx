import { CustomerOrderCard } from "./CustomerOrderCard.jsx";
import { CustomerBalances } from "./CustomerBalances.jsx";
import { EMPTY_ADDRESS, useCustomerAccount } from "./useCustomerAccount.js";
import { CustomerLoginForm } from "./CustomerLoginForm.jsx";
import { CustomerSummaryTab } from "./CustomerSummaryTab.jsx";
import { CustomerOrdersTab } from "./CustomerOrdersTab.jsx";
import { CustomerAddressesTab } from "./CustomerAddressesTab.jsx";
import { CustomerRewardsTab } from "./CustomerRewardsTab.jsx";

import { Check, Gift, LogOut, MapPin, Package, UserRound, X } from "lucide-react";
import { saveCustomerAddresses } from "../../services/customerAuth.js";

import { buildReferralUrl } from "../../utils/referral.js";

import { FlowPage } from "../../components/layout/FlowPage.jsx";
import "./CustomerAccountModal.css";

function addressFormValue(address = {}) {
  return {
    label: address.label || "",
    recipient: address.recipient || "",
    phone: address.phone || "",
    address: address.address || "",
    areaId: address.areaId || "",
    areaName: address.areaName || "",
    originalAreaName: address.areaName || "",
  };
}

export default function CustomerAccountModal({
  open,
  pageMode = false,
  customer,
  initialReferralCode = "",
  onReferralHandled,
  onClose,
  onReorder,
  featureFlags,
}) {
  const {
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
  } = useCustomerAccount({
    customer,
    initialReferralCode,
    pageMode,
    open,
    onClose,
    onReferralHandled,
  });

  if (!open) return null;

  const profile = account?.customer || (customer?.uid ? customer : null);
  const orders = account?.orders || [];
  const rewardTransactions = account?.rewardTransactions || [];
  const addresses = profile?.addresses || [];
  const pointValue = Math.max(0, Number(account?.rules?.pointValue || 100));
  const referralLink = profile?.referralCode
    ? buildReferralUrl(window.location.origin, route("home"), profile.referralCode)
    : "";

  const dateFormatter = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const statusLabel = (status) => {
    const labels = {
      pending: t("Menunggu pembayaran", "Awaiting payment"),
      paid: t("Sudah dibayar", "Paid"),
      processing: t("Sedang diproses", "Processing"),
      shipped: t("Dalam pengiriman", "Shipped"),
      delivered: t("Selesai", "Delivered"),
      cancelled: t("Dibatalkan", "Cancelled"),
      failed: t("Pembayaran gagal", "Payment failed"),
      expired: t("Kedaluwarsa", "Expired"),
    };
    return (
      labels[String(status || "").toLowerCase()] ||
      status ||
      t("Menunggu pembayaran", "Awaiting payment")
    );
  };

  const rewardTransactionLabel = (transaction) => {
    const labels = {
      points_earned: t("Poin dari belanja", "Points earned from purchase"),
      points_redeemed: t("Poin digunakan", "Points used"),
      points_restored: t("Poin dikembalikan", "Points restored"),
      referral_redeemed: t("Saldo referral digunakan", "Referral balance used"),
      referral_restored: t("Saldo referral dikembalikan", "Referral balance restored"),
      referral_join_bonus: t("Bonus memakai referral", "Referral signup bonus"),
      referral_invite_bonus: t("Bonus mengajak teman", "Friend invitation bonus"),
    };
    return labels[transaction.type] || t("Aktivitas reward", "Reward activity");
  };

  const startAddAddress = () => {
    setAddressEditor("new");
    setAddressForm({ ...EMPTY_ADDRESS });
    setError("");
  };

  const startEditAddress = (address, index) => {
    setAddressEditor(index);
    setAddressForm(addressFormValue(address));
    setError("");
  };

  const submitAddress = async (event) => {
    event.preventDefault();
    const nextAddress = {
      label: addressForm.label.trim() || t("Alamat", "Address"),
      recipient: addressForm.recipient.trim(),
      phone: addressForm.phone.replace(/[^0-9+]/g, ""),
      address: addressForm.address.trim(),
      areaId:
        addressForm.areaName.trim() === addressForm.originalAreaName ? addressForm.areaId : "",
      areaName: addressForm.areaName.trim(),
    };
    if (
      nextAddress.recipient.length < 2 ||
      nextAddress.phone.replace(/\D/g, "").length < 9 ||
      nextAddress.address.length < 10
    ) {
      setError(
        t(
          "Lengkapi nama penerima, nomor WhatsApp, dan alamat lengkap.",
          "Complete the recipient name, WhatsApp number, and full address."
        )
      );
      return;
    }
    if (addressEditor === "new" && addresses.length >= 5) {
      setError(t("Maksimal lima alamat tersimpan.", "You can save up to five addresses."));
      return;
    }
    const nextAddresses =
      addressEditor === "new"
        ? [...addresses, nextAddress]
        : addresses.map((address, index) => (index === addressEditor ? nextAddress : address));
    setSavingAddress(true);
    setError("");
    try {
      const saved = await saveCustomerAddresses(nextAddresses);
      setAccount((current) => ({
        ...current,
        customer: { ...current.customer, addresses: saved },
      }));
      setAddressEditor(null);
      setAddressForm({ ...EMPTY_ADDRESS });
      setAccountNotice(t("Alamat berhasil disimpan.", "Address saved."));
    } catch (saveError) {
      setError(localError(saveError.message));
    } finally {
      setSavingAddress(false);
    }
  };

  const removeAddress = async (index) => {
    if (!window.confirm(t("Hapus alamat ini?", "Delete this address?"))) return;
    setSavingAddress(true);
    setError("");
    try {
      const saved = await saveCustomerAddresses(
        addresses.filter((_, itemIndex) => itemIndex !== index)
      );
      setAccount((current) => ({
        ...current,
        customer: { ...current.customer, addresses: saved },
      }));
      setAccountNotice(t("Alamat berhasil dihapus.", "Address deleted."));
    } catch (removeError) {
      setError(localError(removeError.message));
    } finally {
      setSavingAddress(false);
    }
  };

  const tabs = [
    { key: "summary", icon: UserRound, label: t("Ringkasan", "Overview") },
    { key: "orders", icon: Package, label: t("Pesanan", "Orders") },
    { key: "addresses", icon: MapPin, label: t("Alamat", "Addresses") },
    { key: "rewards", icon: Gift, label: t("Reward", "Rewards") },
  ].filter(
    (tab) =>
      tab.key !== "rewards" || featureFlags?.referral !== false || featureFlags?.loyalty !== false
  );

  const selectTab = (key) => {
    setActiveTab(key);
    setAddressEditor(null);
    setError("");
  };
  const balances = (
    <CustomerBalances
      featureFlags={featureFlags}
      t={t}
      profile={profile}
      locale={locale}
      pointValue={pointValue}
    />
  );
  const renderOrder = (order) => (
    <CustomerOrderCard
      order={order}
      key={order.orderId}
      dateFormatter={dateFormatter}
      statusLabel={statusLabel}
      t={t}
      onReorder={onReorder}
      onClose={onClose}
    />
  );

  const Wrapper = isPage ? FlowPage : "div";
  const Heading = isPage ? "h1" : "h2";
  const wrapperProps = isPage
    ? {
        className: `customer-account-page${profile ? " has-profile" : " flow-auth"}`,
        onBack: onClose,
      }
    : { className: "customer-account-backdrop" };

  return (
    <Wrapper {...wrapperProps}>
      <section
        ref={dialogRef}
        tabIndex={-1}
        role={isPage ? "region" : "dialog"}
        aria-modal={isPage ? undefined : true}
        aria-labelledby="customer-account-title"
        className={"customer-account-dialog" + (!profile ? " is-auth" : "")}
      >
        <header className="customer-account-header">
          <div className="customer-account-brand">
            <div>
              <Heading
                id="customer-account-title"
                ref={isPage && profile ? firstRef : undefined}
                tabIndex={isPage && profile ? -1 : undefined}
              >
                {profile
                  ? t("Akun saya", "My account")
                  : challenge
                    ? t("Cek Emailmu", "Check Your Email")
                    : t("Masuk / Daftar", "Sign In / Register")}
              </Heading>
              {!profile && (
                <p>
                  {challenge
                    ? t(
                        "Masukkan Kode 6 Digit Dari Email.",
                        "Enter The 6-Digit Code From Your Email."
                      )
                    : t(
                        "Gunakan Kode Dari Email Untuk Masuk.",
                        "Sign In With A Code Sent To Your Email."
                      )}
                </p>
              )}
              {profile && (
                <p className="customer-identity">
                  <span data-preserve-case>{profile.email}</span>
                  <Check size={14} aria-label={t("Email terverifikasi", "Verified email")} />
                </p>
              )}
            </div>
          </div>
          {profile ? (
            <button
              type="button"
              className="customer-secondary-button customer-signout"
              onClick={signOutCustomer}
            >
              <LogOut size={15} />
              {t("Keluar", "Sign out")}
            </button>
          ) : (
            <button
              type="button"
              className="customer-icon-button"
              onClick={onClose}
              aria-label={t("Tutup akun", "Close account")}
            >
              <X size={18} />
            </button>
          )}
        </header>

        {!profile ? (
          <CustomerLoginForm
            loading={loading}
            challenge={challenge}
            verifyCode={verifyCode}
            sendCode={sendCode}
            firstRef={firstRef}
            email={email}
            setEmail={setEmail}
            error={error}
            featureFlags={featureFlags}
            showReferralInput={showReferralInput}
            setShowReferralInput={setShowReferralInput}
            setError={setError}
            initialReferralCode={initialReferralCode}
            t={t}
            referralCode={referralCode}
            setReferralCode={setReferralCode}
            otpRef={otpRef}
            code={code}
            setCode={setCode}
            message={message}
            resendSeconds={resendSeconds}
            resetEmail={resetEmail}
          />
        ) : (
          <>
            <nav className="customer-tabs" aria-label={t("Menu akun", "Account menu")}>
              {tabs.map(({ key, icon: Icon, label }) => (
                <button
                  key={key}
                  type="button"
                  className={`customer-tab${activeTab === key ? " active" : ""}`}
                  onClick={() => selectTab(key)}
                  aria-current={activeTab === key ? "page" : undefined}
                >
                  <Icon size={14} /> {label}
                </button>
              ))}
            </nav>

            <div className="customer-content" aria-busy={loading}>
              {accountNotice && (
                <div className="customer-notice" role="status">
                  <Check size={15} style={{ flex: "none", marginTop: 1 }} />
                  <span>{accountNotice}</span>
                </div>
              )}
              {error && (
                <p role="alert" className="customer-feedback error">
                  {error}
                </p>
              )}

              {activeTab === "summary" && (
                <CustomerSummaryTab
                  t={t}
                  refreshAccount={refreshAccount}
                  loading={loading}
                  account={account}
                  balances={balances}
                  selectTab={selectTab}
                  orders={orders}
                  addresses={addresses}
                  featureFlags={featureFlags}
                  onClose={onClose}
                />
              )}

              {activeTab === "orders" && (
                <CustomerOrdersTab
                  t={t}
                  refreshAccount={refreshAccount}
                  loading={loading}
                  orders={orders}
                  onClose={onClose}
                  renderOrder={renderOrder}
                />
              )}

              {activeTab === "addresses" && (
                <CustomerAddressesTab
                  t={t}
                  addresses={addresses}
                  addressEditor={addressEditor}
                  startAddAddress={startAddAddress}
                  savingAddress={savingAddress}
                  submitAddress={submitAddress}
                  addressForm={addressForm}
                  setAddressForm={setAddressForm}
                  setAddressEditor={setAddressEditor}
                  setError={setError}
                  startEditAddress={startEditAddress}
                  removeAddress={removeAddress}
                />
              )}

              {activeTab === "rewards" &&
                (featureFlags?.loyalty !== false || featureFlags?.referral !== false) && (
                  <CustomerRewardsTab
                    t={t}
                    refreshAccount={refreshAccount}
                    loading={loading}
                    balances={balances}
                    featureFlags={featureFlags}
                    account={account}
                    pointValue={pointValue}
                    profile={profile}
                    copyValue={copyValue}
                    copiedKey={copiedKey}
                    referralLink={referralLink}
                    rewardTransactions={rewardTransactions}
                    locale={locale}
                    rewardTransactionLabel={rewardTransactionLabel}
                    dateFormatter={dateFormatter}
                  />
                )}
            </div>
          </>
        )}
      </section>
    </Wrapper>
  );
}
