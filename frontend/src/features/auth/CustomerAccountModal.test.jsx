import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { LocaleProvider } from "../../i18n/LocaleContext.jsx";
import CustomerAccountModal from "./CustomerAccountModal.jsx";
import {
  loadCustomerAccount,
  preloadCustomerAuth,
  requestCustomerOtp,
  verifyCustomerOtp,
} from "../../services/customerAuth.js";

vi.mock("../../services/customerAuth.js", () => ({
  loadCustomerAccount: vi.fn(),
  preloadCustomerAuth: vi.fn(),
  requestCustomerOtp: vi.fn(),
  verifyCustomerOtp: vi.fn(),
  saveCustomerAddresses: vi.fn(),
}));

function show(props = {}, locale = "id") {
  return render(
    <MemoryRouter initialEntries={[`/${locale}`]}>
      <LocaleProvider>
        <CustomerAccountModal open onClose={vi.fn()} {...props} />
      </LocaleProvider>
    </MemoryRouter>
  );
}

const submit = () => fireEvent.submit(document.querySelector(".customer-login"));
const enterEmail = () =>
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: " Shopper@Example.Test " },
  });

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  requestCustomerOtp.mockResolvedValue({ challengeId: "test-challenge" });
  verifyCustomerOtp.mockResolvedValue({ referralApplied: false });
  loadCustomerAccount.mockResolvedValue({ customer: { email: "shopper@example.test" } });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it("keeps the email form focused and validates before requesting a code", async () => {
  vi.useFakeTimers();
  show();
  expect(preloadCustomerAuth).toHaveBeenCalledOnce();
  expect(screen.getByRole("dialog", { name: "Masuk / Daftar" })).toBeTruthy();
  expect(screen.queryByText("Email Baru Akan Dibuatkan Akun.")).toBeNull();
  await act(async () => vi.advanceTimersByTime(0));
  expect(document.activeElement).toBe(screen.getByLabelText("Email"));
  submit();
  expect(screen.getByRole("alert").textContent).toContain("email yang valid");
  expect(requestCustomerOtp).not.toHaveBeenCalled();
  expect(screen.queryByLabelText("Kode referral teman")).toBeNull();
});

it("retains invite codes, validates them, and sends normalized values", async () => {
  show({ initialReferralCode: "mg4ef1cf80" });
  const referral = screen.getByLabelText("Kode referral teman");
  expect(referral.value).toBe("MG4EF1CF80");
  enterEmail();
  fireEvent.change(referral, { target: { value: "bad" } });
  submit();
  expect(requestCustomerOtp).not.toHaveBeenCalled();
  expect(screen.getByRole("alert").textContent).toContain("10 karakter");
  fireEvent.change(referral, { target: { value: "mg4ef1cf80" } });
  submit();
  await screen.findByLabelText("Kode verifikasi");
  expect(requestCustomerOtp).toHaveBeenCalledWith("shopper@example.test", "MG4EF1CF80");
});

it("prevents repeated submits while a code request is pending and exposes request errors", async () => {
  let rejectRequest;
  requestCustomerOtp.mockImplementation(
    () =>
      new Promise((resolve, reject) => {
        rejectRequest = reject;
      })
  );
  show();
  enterEmail();
  submit();
  expect(screen.getByRole("button", { name: "Memproses..." }).disabled).toBe(true);
  submit();
  expect(requestCustomerOtp).toHaveBeenCalledOnce();
  await act(async () => rejectRequest(new Error("Kode belum dapat dikirim. Coba lagi sebentar.")));
  expect(screen.getByRole("alert").textContent).toContain("Coba lagi");
  expect(screen.getByRole("button", { name: "Kirim Kode" }).disabled).toBe(false);
});

it("focuses the OTP, keeps verification errors visible and allows changing email", async () => {
  verifyCustomerOtp.mockRejectedValue(new Error("Kode salah atau sudah tidak berlaku."));
  show();
  enterEmail();
  submit();
  const otp = await screen.findByLabelText("Kode verifikasi");
  await waitFor(() => expect(document.activeElement).toBe(otp));
  expect(screen.getByLabelText("Email").disabled).toBe(true);
  expect(screen.getByRole("button", { name: /Kirim ulang/ }).disabled).toBe(true);
  fireEvent.change(otp, { target: { value: "12x" } });
  expect(otp.value).toBe("12");
  submit();
  expect(verifyCustomerOtp).not.toHaveBeenCalled();
  fireEvent.change(otp, { target: { value: "123456" } });
  submit();
  expect(await screen.findByRole("alert")).toBeTruthy();
  await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("Kode salah"));
  expect(verifyCustomerOtp).toHaveBeenCalledWith({
    email: "shopper@example.test",
    challengeId: "test-challenge",
    code: "123456",
  });
  fireEvent.click(screen.getByRole("button", { name: "Gunakan Email Lain" }));
  expect(screen.queryByLabelText("Kode verifikasi")).toBeNull();
  expect(screen.getByLabelText("Email").disabled).toBe(false);
  expect(screen.queryByRole("alert")).toBeNull();
});

it("preserves successful verification and account loading in English", async () => {
  const onReferralHandled = vi.fn();
  show({ onReferralHandled, featureFlags: { referral: false } }, "en");
  expect(screen.queryByRole("button", { name: /Referral/ })).toBeNull();
  enterEmail();
  submit();
  fireEvent.change(await screen.findByLabelText("Verification code"), {
    target: { value: "123456" },
  });
  submit();
  expect(await screen.findByRole("region", { name: "My account" })).toBeTruthy();
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(loadCustomerAccount).toHaveBeenCalledOnce();
  expect(onReferralHandled).toHaveBeenCalledOnce();
});

it("enables resending after the existing cooldown and closes with Escape", async () => {
  vi.useFakeTimers();
  const onClose = vi.fn();
  show({ onClose });
  enterEmail();
  await act(async () => submit());
  await act(async () => vi.advanceTimersByTime(60000));
  const resend = screen.getByRole("button", { name: "Kirim ulang kode" });
  expect(resend.disabled).toBe(false);
  await act(async () => fireEvent.click(resend));
  expect(requestCustomerOtp).toHaveBeenCalledTimes(2);
  fireEvent.keyDown(document, { key: "Escape" });
  expect(onClose).toHaveBeenCalledOnce();
});

it("opens a direct sign-in page without locking scrolling or trapping Escape", () => {
  const onClose = vi.fn();
  show({ pageMode: true, onClose });
  expect(screen.getByRole("main")).toBeTruthy();
  expect(screen.getByRole("heading", { level: 1, name: "Masuk / Daftar" })).toBeTruthy();
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.body.style.overflow).not.toBe("hidden");
  fireEvent.keyDown(document, { key: "Escape" });
  expect(onClose).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Kembali ke toko" }));
  expect(onClose).toHaveBeenCalledOnce();
});

it("loads a signed-in account as a page and switches to saved addresses", async () => {
  show({ customer: { uid: "customer-test", email: "shopper@example.test" } });
  expect(screen.queryByRole("dialog")).toBeNull();
  await screen.findByRole("heading", { name: "Ringkasan akun" });
  fireEvent.click(screen.getByRole("button", { name: "Alamat" }));
  expect(screen.getByRole("heading", { name: "Alamat tersimpan" })).toBeTruthy();
  expect(loadCustomerAccount).toHaveBeenCalled();
});
