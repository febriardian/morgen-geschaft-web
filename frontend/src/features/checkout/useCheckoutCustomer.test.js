import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadCustomerAccount } from "../../services/customerAuth.js";
import { useCheckoutCustomer } from "./useCheckoutCustomer.js";

vi.mock("../../services/customerAuth.js", () => ({ loadCustomerAccount: vi.fn() }));

const account = {
  customer: {
    addresses: [
      {
        recipient: "Saved name",
        phone: "081234567890",
        address: "Jalan Simpan nomor 1",
        areaId: "saved-area",
        areaName: "Ungaran",
      },
    ],
  },
};
function deferred() {
  let resolve;
  const promise = new Promise((done) => {
    resolve = done;
  });
  return { promise, resolve };
}
function setup() {
  const shipping = { selectedArea: null, selectArea: vi.fn() };
  return {
    shipping,
    ...renderHook((props) => useCheckoutCustomer({ ...props, shipping }), {
      initialProps: { open: true, customer: { uid: "first", email: "first@example.test" } },
    }),
  };
}

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
});
afterEach(cleanup);

describe("checkout customer prefill", () => {
  it("preserves edits typed while saved addresses are loading", async () => {
    const pending = deferred();
    loadCustomerAccount.mockReturnValue(pending.promise);
    const { result, shipping } = setup();
    act(() => {
      result.current.setName("Typed name");
      result.current.setPhone("089876543210");
      result.current.setAddressDetail("Jalan Baru nomor 2");
    });
    await act(async () => pending.resolve(account));
    expect(result.current.name).toBe("Typed name");
    expect(result.current.phone).toBe("089876543210");
    expect(result.current.addressDetail).toBe("Jalan Baru nomor 2");
    expect(shipping.selectArea).toHaveBeenCalledWith({ id: "saved-area", name: "Ungaran" });
  });

  it("discards account responses from a previous signed-in identity", async () => {
    const previous = deferred(),
      current = deferred();
    loadCustomerAccount.mockReturnValueOnce(previous.promise).mockReturnValueOnce(current.promise);
    const { result, rerender } = setup();
    rerender({ open: true, customer: { uid: "second", email: "second@example.test" } });
    const currentAccount = { customer: { addresses: [], points: 20 } };
    await act(async () => current.resolve(currentAccount));
    await act(async () => previous.resolve(account));
    expect(result.current.accountRewards).toEqual(currentAccount);
    expect(result.current.email).toBe("second@example.test");
    expect(result.current.name).toBe("");
  });

  it("does not request a saved destination after checkout closes", async () => {
    const pending = deferred();
    loadCustomerAccount.mockReturnValue(pending.promise);
    const { rerender, shipping } = setup();
    rerender({ open: false, customer: { uid: "first", email: "first@example.test" } });
    await act(async () => pending.resolve(account));
    expect(shipping.selectArea).not.toHaveBeenCalled();
  });
});
