import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CheckoutModal } from "./CheckoutModal.jsx";
import { apiFetch } from "../../services/apiClient.js";
import { openMidtransPayment } from "../../utils/midtrans.js";
import { loadCustomerAccount, saveCustomerAddresses } from "../../services/customerAuth.js";
import { getPaymentSession } from "../../utils/paymentStorage.js";

vi.mock("../../i18n/LocaleContext.jsx", () => ({ useLocale: () => ({ locale: "id" }) }));
vi.mock("../../services/apiClient.js", () => ({
  apiFetch: vi.fn(),
  readJsonResponse: async (response) => response.data,
}));
vi.mock("../../utils/midtrans.js", () => ({ openMidtransPayment: vi.fn() }));
vi.mock("../../services/heroExperiment.js", () => ({ getMeasuredHeroVariant: () => "variant-a" }));
vi.mock("../../services/customerAuth.js", () => ({
  customerAuthorizationHeader: async () => ({ Authorization: "Bearer customer-token" }),
  invalidateCustomerAccountCache: vi.fn(),
  loadCustomerAccount: vi.fn(),
  saveCustomerAddresses: vi.fn(),
}));

const cart = [{ id: "p1", name: "Face Wash", price: 50000, qty: 2 }];
const area = { id: "area-1", name: "Ungaran, Semarang" };
const courier = {
  company: "jne",
  serviceCode: "reg",
  courierName: "JNE",
  serviceName: "REG",
  price: 12000,
  duration: "1-2 hari",
  quoteToken: "shipping-proof",
};
const session = {
  orderId: "MG-checkout-test",
  token: "snap-token",
  redirect_url: "https://example.test/pay",
  paymentExpiresAt: "2099-01-01T00:00:00.000Z",
  customerAccessToken: "order-proof",
};
let paymentStatus;
let stockValid;

function setup(props = {}) {
  return render(
    <CheckoutModal open cart={cart} coupons={[]} onClose={vi.fn()} onConfirm={vi.fn()} {...props} />
  );
}

async function enterShipping() {
  fireEvent.click(screen.getByText("Bayar di Website"));
  fireEvent.change(screen.getByLabelText("Nama penerima"), { target: { value: "Pembeli Test" } });
  fireEvent.change(screen.getByLabelText("Nomor HP atau WhatsApp"), {
    target: { value: "081234567890" },
  });
  fireEvent.change(screen.getByLabelText("Alamat lengkap"), {
    target: { value: "Jalan Melati nomor 10" },
  });
  fireEvent.change(screen.getByLabelText("Cari kecamatan atau kota tujuan"), {
    target: { value: "Ungaran" },
  });
  fireEvent.click(await screen.findByRole("option", { name: area.name }));
  await waitFor(() =>
    expect(screen.getByRole("button", { name: "Lanjut ke pembayaran" }).disabled).toBe(false)
  );
  fireEvent.click(screen.getByText("Lanjut ke pembayaran"));
}

async function startPayment() {
  await enterShipping();
  fireEvent.click(screen.getByText("Bayar Sekarang"));
  await waitFor(() => expect(openMidtransPayment).toHaveBeenCalledTimes(1));
  return openMidtransPayment.mock.calls[0][0].callbacks;
}

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  paymentStatus = "pending";
  stockValid = true;
  openMidtransPayment.mockResolvedValue({ mode: "popup" });
  loadCustomerAccount.mockResolvedValue({ customer: { addresses: [] } });
  saveCustomerAddresses.mockResolvedValue({});
  apiFetch.mockImplementation(async (path) => {
    if (path.startsWith("/api/shipping/areas")) return { ok: true, data: { areas: [area] } };
    if (path === "/api/shipping/rates") return { ok: true, data: { pricing: [courier] } };
    if (path === "/api/coupons/validate")
      return {
        ok: true,
        data: {
          valid: true,
          coupon: { code: "SAVE10", type: "percent", value: 10, singleUse: true },
        },
      };
    if (path === "/api/validate-stock")
      return {
        ok: true,
        data: { valid: stockValid, issues: [{ name: "Face Wash", available: 1 }] },
      };
    if (path === "/api/create-transaction") return { ok: true, data: session };
    if (path.includes("/payment-expire-check"))
      return { ok: true, data: { status: paymentStatus } };
    throw new Error(`Unexpected request: ${path}`);
  });
});

afterEach(cleanup);

describe("CheckoutModal checkout flow", () => {
  it("keeps checkout on a scrollable page and updates its order summary through payment", async () => {
    const onClose = vi.fn();
    setup({ pageMode: true, onClose });
    expect(screen.getByRole("main")).toBeTruthy();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.body.style.overflow).not.toBe("hidden");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).not.toHaveBeenCalled();
    const summary = screen.getByRole("complementary", { name: "Pesananmu" });
    expect(within(summary).getByText("Pilih alamat")).toBeTruthy();
    await enterShipping();
    expect(screen.getByRole("heading", { level: 1, name: "Konfirmasi pesanan" })).toBeTruthy();
    expect(within(summary).getByText("Rp112.000")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Bayar Sekarang" }));
    await waitFor(() => expect(openMidtransPayment).toHaveBeenCalledOnce());
    expect(apiFetch.mock.calls.filter(([path]) => path === "/api/create-transaction")).toHaveLength(1);
  }, 15000);
  it("keeps validation and the accessible dialog title across shipping steps", async () => {
    setup();
    fireEvent.click(screen.getByText("Bayar di Website"));
    expect(screen.getByRole("dialog", { name: "Data pengiriman" })).toBeTruthy();
    expect(screen.getByText("Lanjut ke pembayaran").disabled).toBe(true);
    fireEvent.change(screen.getByLabelText("Nomor HP atau WhatsApp"), { target: { value: "123" } });
    expect(screen.getByText("Format: 08xxxxxxxxxx (10-15 digit).")).toBeTruthy();
  });

  it("supports keyboard area selection without closing checkout and keeps an explicit close action", async () => {
    const onClose = vi.fn();
    setup({ onClose });
    fireEvent.click(screen.getByText("Bayar di Website"));
    expect(document.activeElement).toBe(screen.getByLabelText("Nama penerima"));
    expect(screen.getByRole("group", { name: "Penerima" })).toBeTruthy();
    expect(screen.getByRole("group", { name: "Alamat" })).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Nama penerima"), { target: { value: "Pembeli Test" } });
    fireEvent.change(screen.getByLabelText("Nomor HP atau WhatsApp"), {
      target: { value: "081234567890" },
    });
    fireEvent.change(screen.getByLabelText("Alamat lengkap"), {
      target: { value: "Jalan Uji Nomor 10" },
    });
    const search = screen.getByRole("combobox", { name: "Cari kecamatan atau kota tujuan" });
    fireEvent.change(search, { target: { value: "Ungaran" } });
    await screen.findByRole("option", { name: area.name });
    fireEvent.keyDown(search, { key: "Escape" });
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.queryByRole("listbox")).toBeNull();
    fireEvent.focus(search);
    fireEvent.keyDown(search, { key: "ArrowDown" });
    fireEvent.keyDown(search, { key: "Enter" });
    await waitFor(() => expect(search.value).toBe(area.name));
    expect(screen.queryByRole("listbox")).toBeNull();
    await screen.findByText("Pilih jasa pengiriman:");
    await waitFor(() => expect(screen.getByText("Lanjut ke pembayaran").disabled).toBe(false));
    fireEvent.click(screen.getByRole("button", { name: /JNE/ }));
    expect(screen.getByRole("dialog", { name: "Data pengiriman" })).toBeTruthy();
    expect(apiFetch.mock.calls.some(([path]) => path === "/api/create-transaction")).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Tutup Pemesanan" }));
    expect(onClose).toHaveBeenCalledOnce();
  }, 15000);

  it("validates a coupon, submits the shipping proof, and completes payment", async () => {
    const onConfirm = vi.fn();
    setup({ onConfirm });
    fireEvent.change(screen.getByLabelText("Kode kupon"), { target: { value: "save10" } });
    fireEvent.click(screen.getByText("Pakai"));
    await screen.findByText("SAVE10");
    const callbacks = await startPayment();
    const [, request] = apiFetch.mock.calls.find(([path]) => path === "/api/create-transaction");
    expect(JSON.parse(request.body)).toMatchObject({
      locale: "id",
      customerName: "Pembeli Test",
      customerPhone: "081234567890",
      address: "Jalan Melati nomor 10, Ungaran, Semarang",
      couponCode: "SAVE10",
      shippingQuoteToken: "shipping-proof",
      destinationAreaId: area.id,
      items: [{ id: "p1", qty: 2, price: 50000 }],
    });
    expect(getPaymentSession(session.orderId)?.token).toBe("snap-token");
    act(() => callbacks.onPending());
    expect(await screen.findByText("Menunggu pembayaran")).toBeTruthy();
    expect(screen.getByText("Rp102.000")).toBeTruthy();
    act(() => callbacks.onSuccess());
    expect(await screen.findByText("Pembayaran berhasil")).toBeTruthy();
    expect(getPaymentSession(session.orderId)).toBeNull();
    expect(JSON.parse(localStorage.getItem("mg_used_coupons"))).toEqual(["SAVE10"]);
    fireEvent.click(screen.getByText("Lanjut belanja"));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("blocks transaction creation when stock has changed", async () => {
    stockValid = false;
    setup();
    await enterShipping();
    fireEvent.click(screen.getByText("Bayar Sekarang"));
    expect(await screen.findByText(/Stok berubah:/)).toBeTruthy();
    expect(apiFetch.mock.calls.some(([path]) => path === "/api/create-transaction")).toBe(false);
    expect(openMidtransPayment).not.toHaveBeenCalled();
  });

  it("preserves the idempotency key on an in-progress retry and submits free-shipping proof", async () => {
    let attempts = 0;
    const defaultImplementation = apiFetch.getMockImplementation();
    apiFetch.mockImplementation((path, ...args) => {
      if (path === "/api/shipping/rates")
        return Promise.resolve({
          ok: true,
          data: { freeShipping: true, quoteToken: "free-proof" },
        });
      if (path === "/api/create-transaction" && attempts++ === 0)
        return Promise.resolve({ ok: false, data: { error: "Transaksi sedang dibuat" } });
      return defaultImplementation(path, ...args);
    });
    setup();
    await enterShipping();
    fireEvent.click(screen.getByText("Bayar Sekarang"));
    await screen.findByText("Transaksi sedang dibuat");
    fireEvent.click(screen.getByText("Bayar Sekarang"));
    await waitFor(() => expect(openMidtransPayment).toHaveBeenCalledTimes(1));
    const requests = apiFetch.mock.calls
      .filter(([path]) => path === "/api/create-transaction")
      .map(([, request]) => JSON.parse(request.body));
    expect(requests).toHaveLength(2);
    expect(requests[0].idempotencyKey).toBeTruthy();
    expect(requests[1].idempotencyKey).toBe(requests[0].idempotencyKey);
    expect(requests[1].shippingQuoteToken).toBe("free-proof");
  });

  it("resumes a closed popup using the same session without a second transaction", async () => {
    setup();
    const callbacks = await startPayment();
    act(() => callbacks.onClose());
    fireEvent.click(await screen.findByText("Lanjutkan pembayaran"));
    await waitFor(() => expect(openMidtransPayment).toHaveBeenCalledTimes(2));
    expect(openMidtransPayment.mock.calls[1][0].token).toBe(session.token);
    expect(apiFetch.mock.calls.filter(([path]) => path === "/api/create-transaction")).toHaveLength(
      1
    );
  });

  it("clears an expired session and offers a new order", async () => {
    setup();
    const callbacks = await startPayment();
    paymentStatus = "expired";
    act(() => callbacks.onPending());
    expect(await screen.findByText("Waktu pembayaran habis")).toBeTruthy();
    expect(screen.queryByText("Lanjutkan pembayaran")).toBeNull();
    expect(screen.getByText("Buat pesanan ulang")).toBeTruthy();
    expect(getPaymentSession(session.orderId)).toBeNull();
  });

  it("prefills the signed-in address and respects disabled reward feature flags", async () => {
    loadCustomerAccount.mockResolvedValue({
      customer: {
        points: 100,
        referralCredit: 20000,
        addresses: [
          {
            recipient: "Pelanggan Akun",
            phone: "081234567890",
            address: "Jalan Akun nomor 20",
            areaId: area.id,
            areaName: area.name,
          },
        ],
      },
    });
    setup({
      customer: { uid: "customer-1", email: "buyer@example.test" },
      featureFlags: { loyalty: false, referral: false, heroExperiment: false },
    });
    await waitFor(() => expect(loadCustomerAccount).toHaveBeenCalledTimes(1));
    fireEvent.click(screen.getByText("Bayar di Website"));
    await waitFor(() =>
      expect(screen.getByLabelText("Nama penerima").value).toBe("Pelanggan Akun")
    );
    expect(screen.getByLabelText("Email (opsional, untuk struk)").disabled).toBe(true);
    await waitFor(() => expect(screen.getByText("Lanjut ke pembayaran").disabled).toBe(false));
    fireEvent.click(screen.getByText("Lanjut ke pembayaran"));
    fireEvent.click(screen.getByText("Bayar Sekarang"));
    await waitFor(() => expect(openMidtransPayment).toHaveBeenCalledTimes(1));
    const [, request] = apiFetch.mock.calls.find(([path]) => path === "/api/create-transaction");
    expect(request.headers.Authorization).toBe("Bearer customer-token");
    expect(JSON.parse(request.body)).toMatchObject({
      loyaltyPointsToRedeem: 0,
      referralCreditToRedeem: 0,
      heroVariant: "",
    });
    expect(saveCustomerAddresses).toHaveBeenCalledWith([
      expect.objectContaining({ address: "Jalan Akun nomor 20", areaId: area.id }),
    ]);
  });

  it("submits the selected point amount and referral balance", async () => {
    loadCustomerAccount.mockResolvedValue({
      customer: { points: 100, referralCredit: 20000, addresses: [] },
    });
    setup({ customer: { uid: "customer-1", email: "buyer@example.test" } });
    fireEvent.click(await screen.findByRole("checkbox", { name: /Gunakan poin/ }));
    fireEvent.change(screen.getByLabelText("Poin yang digunakan"), { target: { value: "20" } });
    fireEvent.click(screen.getByRole("checkbox", { name: /Gunakan saldo referral/ }));
    const callbacks = await startPayment();
    const [, request] = apiFetch.mock.calls.find(([path]) => path === "/api/create-transaction");
    expect(JSON.parse(request.body)).toMatchObject({
      loyaltyPointsToRedeem: 20,
      referralCreditToRedeem: 20000,
    });
    act(() => callbacks.onPending());
    expect(await screen.findByText("Rp90.000")).toBeTruthy();
  });

  it("ignores a payment-status response received after checkout is reset", async () => {
    let resolveStatus;
    const pendingStatus = new Promise((resolve) => {
      resolveStatus = resolve;
    });
    const defaultImplementation = apiFetch.getMockImplementation();
    apiFetch.mockImplementation((path, ...args) =>
      path.includes("/payment-expire-check") ? pendingStatus : defaultImplementation(path, ...args)
    );
    const onConfirm = vi.fn();
    setup({ onConfirm });
    const callbacks = await startPayment();
    act(() => callbacks.onPending());
    await waitFor(() =>
      expect(apiFetch.mock.calls.some(([path]) => path.includes("/payment-expire-check"))).toBe(
        true
      )
    );
    fireEvent.click(screen.getByText("Lanjut belanja"));
    await act(async () => resolveStatus({ ok: true, data: { status: "expired" } }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Pilih tempat belanja")).toBeTruthy();
    expect(screen.queryByText("Waktu pembayaran habis")).toBeNull();
    expect(getPaymentSession(session.orderId)?.token).toBe(session.token);
  });
});
