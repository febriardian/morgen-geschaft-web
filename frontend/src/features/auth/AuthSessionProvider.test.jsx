import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { MemoryRouter, useLocation, useNavigate } from "react-router-dom";
import { LocaleProvider } from "../../i18n/LocaleContext.jsx";
import { AuthSessionProvider, useAuthSession } from "./AuthSessionProvider.jsx";

const fixture = vi.hoisted(() => ({
  listener: null,
  unsubscribe: vi.fn(),
  signOut: vi.fn(),
  publicRender: vi.fn(),
}));

vi.mock("../../services/firebaseAuth.js", () => ({
  subscribeToAdminAuth: (listener) => {
    fixture.listener = listener;
    return fixture.unsubscribe;
  },
  signOutAdmin: fixture.signOut,
}));
vi.mock("../../services/customerAuth.js", () => ({
  loadCustomerAccount: vi.fn().mockResolvedValue({}),
}));
vi.mock("../../hooks/useFirestoreData.js", () => ({
  useProducts: () => ({ products: [] }),
  useCoupons: () => [],
}));
vi.mock("../admin/AdminPanel.jsx", () => ({
  AdminPanel: () => <main data-testid="admin-panel">Dashboard admin</main>,
}));

function PublicPage() {
  const { customer } = useAuthSession();
  fixture.publicRender();
  return <main data-testid="public-page">{customer?.email || "Toko"}</main>;
}

function Navigation() {
  const location = useLocation();
  const navigate = useNavigate();
  return (
    <>
      <p data-testid="url">{location.pathname}</p>
      <button onClick={() => navigate(-1)}>Browser back</button>
    </>
  );
}

function start(entries = ["/id"]) {
  return render(
    <MemoryRouter initialEntries={entries}>
      <LocaleProvider>
        <Navigation />
        <AuthSessionProvider>
          <PublicPage />
        </AuthSessionProvider>
      </LocaleProvider>
    </MemoryRouter>
  );
}

function user(claims = { admin: true, firebase: { sign_in_second_factor: "totp" } }, emailVerified = true) {
  return {
    uid: "session-test",
    email: "admin@example.test",
    emailVerified,
    getIdTokenResult: vi.fn().mockResolvedValue({ claims }),
  };
}

async function emit(value) {
  await waitFor(() => expect(fixture.listener).toBeTypeOf("function"));
  await act(async () => { await fixture.listener(value); });
}

beforeEach(() => {
  vi.clearAllMocks();
  fixture.listener = null;
  fixture.signOut.mockReset();
  fixture.signOut.mockImplementation(async () => { await fixture.listener(null); });
  localStorage.clear();
  vi.stubEnv("VITE_REQUIRE_ADMIN_MFA", "true");
});

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

it("waits for the initial session before mounting public pages", async () => {
  start();
  expect(screen.getByRole("status")).toBeTruthy();
  expect(fixture.publicRender).not.toHaveBeenCalled();
  await emit(null);
  expect(screen.getByTestId("public-page")).toBeTruthy();
});

it.each(["/id", "/id/katalog", "/id/checkout", "/id/artikel/panduan", "/en", "/en/account"])(
  "opens only the admin workspace for a verified admin visiting %s",
  async (path) => {
    start([path]);
    await emit(user());
    await waitFor(() => expect(screen.getByTestId("url").textContent).toBe(
      path.startsWith("/en") ? "/en/admin" : "/id/admin"
    ));
    expect(await screen.findByTestId("admin-panel")).toBeTruthy();
    expect(fixture.publicRender).not.toHaveBeenCalled();
    expect(screen.queryByTestId("public-page")).toBeNull();
  }
);

it("keeps an active admin in the workspace after browser Back", async () => {
  start(["/id", "/id/admin"]);
  await emit(user());
  await screen.findByTestId("admin-panel");
  fireEvent.click(screen.getByRole("button", { name: "Browser back" }));
  await waitFor(() => expect(screen.getByTestId("url").textContent).toBe("/id/admin"));
  expect(screen.getByTestId("admin-panel")).toBeTruthy();
  expect(fixture.publicRender).not.toHaveBeenCalled();
});

it("keeps the admin workspace during a language change", async () => {
  start(["/id/admin"]);
  await emit(user());
  await screen.findByTestId("admin-panel");
  fireEvent.click(screen.getByRole("button", { name: "EN" }));
  await waitFor(() => expect(screen.getByTestId("url").textContent).toBe("/en/admin"));
  expect(screen.getByTestId("admin-panel")).toBeTruthy();
  expect(fixture.publicRender).not.toHaveBeenCalled();
});

it.each([
  [{ customer: true }, true],
  [{ admin: true }, true],
  [{ admin: true, firebase: { sign_in_second_factor: "totp" } }, false],
])("keeps sessions without verified admin access outside the workspace", async (claims, emailVerified) => {
  start();
  await emit(user(claims, emailVerified));
  expect(screen.getByTestId("public-page")).toBeTruthy();
  expect(screen.queryByTestId("admin-panel")).toBeNull();
});

it("signs out through the admin header and removes the workspace", async () => {
  start(["/id/admin"]);
  await emit(user());
  await screen.findByTestId("admin-panel");
  fireEvent.click(screen.getByRole("button", { name: "Keluar" }));
  await screen.findByTestId("public-page");
  expect(fixture.signOut).toHaveBeenCalledOnce();
  expect(screen.queryByTestId("admin-panel")).toBeNull();
  expect(screen.getByTestId("url").textContent).toBe("/id/admin");
});

it("keeps the workspace and offers retry when sign-out fails", async () => {
  fixture.signOut.mockRejectedValue(new Error("network"));
  start(["/id/admin"]);
  await emit(user());
  await screen.findByTestId("admin-panel");
  fireEvent.click(screen.getByRole("button", { name: "Keluar" }));
  expect((await screen.findByRole("alert")).textContent).toContain("Gagal keluar");
  expect(screen.getByRole("button", { name: "Keluar" }).disabled).toBe(false);
  expect(screen.getByTestId("admin-panel")).toBeTruthy();
  expect(fixture.publicRender).not.toHaveBeenCalled();
});

it("discards an older token check that finishes after sign-out", async () => {
  let resolveToken;
  const staleUser = user();
  staleUser.getIdTokenResult.mockImplementation(() => new Promise((resolve) => {
    resolveToken = resolve;
  }));
  start(["/id/admin"]);
  await waitFor(() => expect(fixture.listener).toBeTypeOf("function"));
  let check;
  act(() => { check = fixture.listener(staleUser); });
  await emit(null);
  await act(async () => {
    resolveToken({ claims: { admin: true, firebase: { sign_in_second_factor: "totp" } } });
    await check;
  });
  expect(screen.getByTestId("public-page")).toBeTruthy();
  expect(screen.queryByTestId("admin-panel")).toBeNull();
});
