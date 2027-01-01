import {
  customerAuthorizationHeader,
  invalidateCustomerAccountCache,
  saveCustomerAddresses,
} from "../../services/customerAuth.js";
import { apiFetch, readJsonResponse } from "../../services/apiClient.js";
import { getMeasuredHeroVariant } from "../../services/heroExperiment.js";

export async function createCheckoutTransaction({
  contact,
  shipping,
  discounts,
  customer,
  idempotencyKey,
  locale,
  cart,
  featureFlags,
}) {
  const { name, email, phone, accountRewards, addressDetailTrimmed, fullAddress } = contact;
  const { selectedArea, selectedShipping, shippingFree, freeShippingQuoteToken } = shipping;
  const { appliedCoupon, loyaltyPointsToRedeem, referralCreditToRedeem } = discounts;
  const authHeaders = customer ? await customerAuthorizationHeader() : {};
  const res = await apiFetch(`/api/create-transaction`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders },
    body: JSON.stringify({
      idempotencyKey,
      locale,
      customerName: name,
      customerEmail: email,
      customerPhone: phone,
      address: fullAddress,
      items: cart.map((c) => ({
        id: c.id,
        name: c.name,
        nameId: c._raw?.name || c.name,
        nameEn: c._raw?.nameEn || (locale === "en" ? c.name : ""),
        price: c.price,
        qty: c.qty,
      })),
      couponCode: appliedCoupon?.code || "",
      loyaltyPointsToRedeem: featureFlags?.loyalty === false ? 0 : loyaltyPointsToRedeem,
      referralCreditToRedeem: featureFlags?.referral === false ? 0 : referralCreditToRedeem,
      heroVariant: featureFlags?.heroExperiment === false ? "" : getMeasuredHeroVariant(),
      shippingQuoteToken: shippingFree
        ? freeShippingQuoteToken
        : selectedShipping?.quoteToken || "",
      destinationAreaId: selectedArea?.id || "",
      destinationAreaName: selectedArea?.name || "",
    }),
  });
  const data = await readJsonResponse(res);
  if (!res.ok) throw new Error(data.error || "Gagal membuat transaksi.");
  invalidateCustomerAccountCache();

  const session = {
    orderId: data.orderId,
    token: data.token,
    redirectUrl: data.redirect_url || "",
    expiresAt: data.paymentExpiresAt || "",
    cancelToken: data.cancelToken || "",
    customerAccessToken: data.customerAccessToken || "",
  };
  if (customer) {
    const existing = accountRewards?.customer?.addresses || [];
    const nextAddress = {
      label: "Alamat utama",
      recipient: name,
      phone,
      address: addressDetailTrimmed,
      areaId: selectedArea?.id || "",
      areaName: selectedArea?.name || "",
    };
    const deduplicated = [
      nextAddress,
      ...existing.filter(
        (item) => item.address !== nextAddress.address || item.areaId !== nextAddress.areaId
      ),
    ].slice(0, 5);
    void saveCustomerAddresses(deduplicated).catch(() => {});
  }

  return session;
}

export function createCheckoutIdempotencyKey() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID().replace(/-/g, "");
  if (globalThis.crypto?.getRandomValues) {
    const bytes = new Uint8Array(32);
    globalThis.crypto.getRandomValues(bytes);
    return Array.from(bytes, (value) => value.toString(16).padStart(2, "0")).join("");
  }
  throw new Error(
    "Browser ini tidak mendukung pembuatan transaksi yang aman. Perbarui browser lalu coba lagi."
  );
}
