import { useState } from "react";
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { StorefrontDialogProvider, useStorefrontDialogs } from "./useStorefrontDialogs.jsx";

afterEach(cleanup);

function Screen() {
  const [count, setCount] = useState(0);
  const location = useLocation();
  const { activeDialog, openDialog, closeDialog, enterAdmin } = useStorefrontDialogs();
  return (
    <>
      <p data-testid="background">{location.pathname}</p>
      <button onClick={() => setCount(count + 1)}>Count {count}</button>
      <button onClick={() => openDialog("account")}>Account</button>
      <button onClick={() => openDialog("checkout")}>Checkout</button>
      <button onClick={() => openDialog("admin")}>Admin</button>
      {activeDialog && (
        <div role="dialog">
          {activeDialog}
          <button onClick={closeDialog}>Close</button>
          <button onClick={enterAdmin}>Admin authenticated</button>
        </div>
      )}
    </>
  );
}
function Harness() {
  const location = useLocation();
  const navigate = useNavigate();
  const { backgroundLocation } = useStorefrontDialogs();
  return (
    <>
      <p data-testid="url">{location.pathname}</p>
      <button onClick={() => navigate(-1)}>Browser back</button>
      <button onClick={() => navigate(1)}>Browser forward</button>
      <button onClick={() => navigate("/en/account", { state: location.state })}>
        English account
      </button>
      <Routes location={backgroundLocation || location}>
        <Route path="*" element={<Screen />} />
      </Routes>
    </>
  );
}
function start(path, state = null) {
  window.history.replaceState(state, "", path);
  render(
    <BrowserRouter>
      <StorefrontDialogProvider>
        <Harness />
      </StorefrontDialogProvider>
    </BrowserRouter>
  );
}
async function url(path) {
  await waitFor(() => expect(screen.getByTestId("url").textContent).toBe(path));
}

it("retains the background and component state across opening, back, forward and closing", async () => {
  start("/id/produk/produk-uji-p1");
  fireEvent.click(screen.getByText("Count 0"));
  fireEvent.click(screen.getByText("Account"));
  await url("/id/akun");
  expect(screen.getByTestId("background").textContent).toBe("/id/produk/produk-uji-p1");
  expect(screen.getByText("Count 1")).toBeTruthy();
  fireEvent.click(screen.getByText("Browser back"));
  await url("/id/produk/produk-uji-p1");
  expect(screen.queryByRole("dialog")).toBeNull();
  fireEvent.click(screen.getByText("Browser forward"));
  await url("/id/akun");
  fireEvent.click(screen.getByText("English account"));
  await url("/en/account");
  fireEvent.click(screen.getByText("Close"));
  await url("/id/produk/produk-uji-p1");
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.getByText("Count 1")).toBeTruthy();
});

it("supports direct checkout links and ignores an external or dialog background", async () => {
  start("/id/checkout", {
    usr: { storefrontBackground: { pathname: "https://example.com" }, storefrontReturnIndex: 0 },
    idx: 0,
  });
  expect(screen.getByRole("dialog").textContent).toContain("checkout");
  const length = window.history.length;
  fireEvent.click(screen.getByText("Close"));
  await url("/id");
  expect(window.history.length).toBe(length);
  fireEvent.click(screen.getByText("Checkout"));
  await url("/id/checkout");
  expect(window.location.search).toBe("");
});

it("replaces the admin login background after authentication and retains a direct dashboard URL", async () => {
  start("/en");
  fireEvent.click(screen.getByText("Admin"));
  await url("/en/admin");
  expect(screen.getByTestId("background").textContent).toBe("/en/admin");
  fireEvent.click(screen.getByText("Admin authenticated"));
  await waitFor(() => expect(screen.getByTestId("background").textContent).toBe("/en/admin"));
  expect(window.history.state.usr).toBeNull();
});

it("opens checkout as a page and returns to its original product with browser history", async () => {
  start("/id/produk/produk-uji-p1");
  fireEvent.click(screen.getByText("Checkout"));
  await url("/id/checkout");
  expect(screen.getByTestId("background").textContent).toBe("/id/checkout");
  fireEvent.click(screen.getByText("Close"));
  await url("/id/produk/produk-uji-p1");
  fireEvent.click(screen.getByText("Browser forward"));
  await url("/id/checkout");
  expect(screen.getByTestId("background").textContent).toBe("/id/checkout");
});
