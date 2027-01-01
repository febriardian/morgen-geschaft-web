import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { LoginModal } from "./LoginModal.jsx";

const { navigate } = vi.hoisted(() => ({ navigate: vi.fn() }));
vi.mock("react-router-dom", async (importOriginal) => ({
  ...await importOriginal(),
  useNavigate: () => navigate,
}));
vi.mock("../../i18n/LocaleContext.jsx", () => ({ useLocale: () => ({ locale: "id" }) }));
const authApi = {
  beginAdminSignIn: vi.fn(),
  completeAdminTotpSignIn: vi.fn(),
  getAdminSessionStatus: vi.fn(),
  signOutAdmin: vi.fn(),
  adminAuthMessage: (error) => error.message,
};
const loadAuth = async () => authApi;

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  vi.stubEnv("VITE_REQUIRE_ADMIN_MFA", "true");
  authApi.getAdminSessionStatus.mockResolvedValue({
    isAdmin: true,
    emailVerified: true,
    hasSecondFactor: true,
  });
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

const credentials = () => {
  fireEvent.change(screen.getByLabelText("Email admin"), {
    target: { value: "admin@example.test" },
  });
  fireEvent.change(screen.getByLabelText("Password"), {
    target: { value: "synthetic-test-password" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Masuk" }));
};

it("shows a dedicated admin page with normal scrolling and an explicit return action", () => {
  const onClose = vi.fn();
  render(<LoginModal open loadAuth={loadAuth} onClose={onClose} />);
  expect(screen.getByRole("main")).toBeTruthy();
  expect(screen.getByRole("heading", { level: 1, name: "Masuk admin" })).toBeTruthy();
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.queryByText(/SECURE ACCESS/)).toBeNull();
  expect(document.body.style.overflow).not.toBe("hidden");
  fireEvent.keyDown(document, { key: "Escape" });
  expect(onClose).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Kembali ke toko" }));
  expect(onClose).toHaveBeenCalledOnce();
});

it("retains the Authenticator challenge and authenticates only after verification", async () => {
  const resolver = { session: "test-mfa-session" };
  const credential = { user: { email: "admin@example.test" } };
  authApi.beginAdminSignIn.mockResolvedValue({ resolver });
  authApi.completeAdminTotpSignIn.mockResolvedValue(credential);
  const onAuthenticated = vi.fn();
  render(
    <LoginModal open loadAuth={loadAuth} onClose={vi.fn()} onAuthenticated={onAuthenticated} />
  );
  await act(async () => {
    credentials();
    await vi.dynamicImportSettled();
  });
  const code = await screen.findByLabelText("Kode 6 digit");
  expect(onAuthenticated).not.toHaveBeenCalled();
  fireEvent.change(code, { target: { value: "123456" } });
  fireEvent.click(screen.getByRole("button", { name: "Verifikasi dan masuk" }));
  await waitFor(() => expect(onAuthenticated).toHaveBeenCalledOnce());
  expect(authApi.completeAdminTotpSignIn).toHaveBeenCalledWith(resolver, "123456");
  expect(navigate).toHaveBeenCalledWith("/id/admin", { replace: true, state: null });
});

it("opens the dashboard after verified sign-in without calling the return-to-store action", async () => {
  authApi.beginAdminSignIn.mockResolvedValue({
    credential: { user: { email: "admin@example.test" } },
  });
  const onClose = vi.fn();
  render(<LoginModal open loadAuth={loadAuth} onClose={onClose} />);
  await act(async () => {
    credentials();
    await vi.dynamicImportSettled();
  });
  await waitFor(() => expect(navigate).toHaveBeenCalledWith(
    "/id/admin", { replace: true, state: null }
  ));
  expect(onClose).not.toHaveBeenCalled();
});

it("keeps restricted accounts outside the dashboard", async () => {
  authApi.beginAdminSignIn.mockResolvedValue({
    credential: { user: { email: "shopper@example.test" } },
  });
  authApi.getAdminSessionStatus.mockResolvedValue({ isAdmin: false });
  const onAuthenticated = vi.fn();
  render(
    <LoginModal open loadAuth={loadAuth} onClose={vi.fn()} onAuthenticated={onAuthenticated} />
  );
  await act(async () => {
    credentials();
    await vi.dynamicImportSettled();
  });
  expect((await screen.findByRole("alert")).textContent).toContain("belum memiliki akses admin");
  expect(authApi.signOutAdmin).toHaveBeenCalled();
  expect(onAuthenticated).not.toHaveBeenCalled();
  expect(navigate).not.toHaveBeenCalled();
});
