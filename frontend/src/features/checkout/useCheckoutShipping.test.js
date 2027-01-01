import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiFetch } from "../../services/apiClient.js";
import { useCheckoutShipping } from "./useCheckoutShipping.js";

vi.mock("../../services/apiClient.js", () => ({
  apiFetch: vi.fn(),
  readJsonResponse: async (response) => response.data,
}));

const cart = [{ id: "p1", qty: 2 }];
const firstArea = { id: "first", name: "Semarang" };
const secondArea = { id: "second", name: "Ungaran" };
const courier = { company: "jne", serviceCode: "reg", price: 12000, quoteToken: "quote-second" };
const response = (data) => ({ ok: true, data });
function deferred() {
  let resolve;
  const promise = new Promise((done) => {
    resolve = done;
  });
  return { promise, resolve };
}
function setup() {
  return renderHook(({ open }) => useCheckoutShipping({ cart, open }), {
    initialProps: { open: true },
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("checkout shipping requests", () => {
  it("debounces area searches and sends only the latest input", async () => {
    apiFetch.mockResolvedValue(response({ areas: [secondArea] }));
    const { result } = setup();
    act(() => result.current.searchArea("Semarang"));
    await act(() => vi.advanceTimersByTimeAsync(200));
    act(() => result.current.searchArea("Ungaran"));
    await act(() => vi.advanceTimersByTimeAsync(400));
    expect(apiFetch).toHaveBeenCalledTimes(1);
    expect(apiFetch).toHaveBeenCalledWith("/api/shipping/areas?input=Ungaran");
    expect(result.current.areaResults).toEqual([secondArea]);
  });

  it("ignores area results that arrive after a newer search", async () => {
    const older = deferred(),
      newer = deferred();
    apiFetch.mockReturnValueOnce(older.promise).mockReturnValueOnce(newer.promise);
    const { result } = setup();
    act(() => result.current.searchArea("Semarang"));
    await act(() => vi.advanceTimersByTimeAsync(400));
    act(() => result.current.searchArea("Ungaran"));
    await act(() => vi.advanceTimersByTimeAsync(400));
    await act(async () => newer.resolve(response({ areas: [secondArea] })));
    await act(async () => older.resolve(response({ areas: [firstArea] })));
    expect(result.current.areaResults).toEqual([secondArea]);
    expect(result.current.areaLoading).toBe(false);
  });

  it("keeps the newest destination quote when rates arrive out of order", async () => {
    const older = deferred(),
      newer = deferred();
    apiFetch.mockReturnValueOnce(older.promise).mockReturnValueOnce(newer.promise);
    const { result } = setup();
    let firstRequest, secondRequest;
    act(() => {
      firstRequest = result.current.selectArea(firstArea);
    });
    act(() => {
      secondRequest = result.current.selectArea(secondArea);
    });
    await act(async () => {
      newer.resolve(response({ pricing: [courier] }));
      await secondRequest;
    });
    await act(async () => {
      older.resolve(response({ freeShipping: true, quoteToken: "old-quote" }));
      await firstRequest;
    });
    expect(result.current.selectedArea).toEqual(secondArea);
    expect(result.current.selectedShipping).toEqual(courier);
    expect(result.current.shippingFree).toBe(false);
    expect(result.current.freeShippingQuoteToken).toBe("");
    expect(JSON.parse(apiFetch.mock.calls[1][1].body)).toEqual({
      destinationAreaId: secondArea.id,
      destinationAreaName: secondArea.name,
      items: cart,
    });
  });

  it("clears free-shipping proof when the destination changes", async () => {
    apiFetch.mockResolvedValue(
      response({ freeShipping: true, quoteToken: "free-proof", message: "Gratis ongkir!" })
    );
    const { result } = setup();
    await act(() => result.current.selectArea(firstArea));
    expect(result.current.freeShippingQuoteToken).toBe("free-proof");
    act(() => result.current.searchArea("U"));
    expect(result.current.selectedArea).toBeNull();
    expect(result.current.shippingFree).toBe(false);
    expect(result.current.freeShippingQuoteToken).toBe("");
  });

  it("discards a rate response after reset", async () => {
    const pending = deferred();
    apiFetch.mockReturnValue(pending.promise);
    const { result } = setup();
    let request;
    act(() => {
      request = result.current.selectArea(firstArea);
    });
    act(() => result.current.resetShipping());
    await act(async () => {
      pending.resolve(response({ freeShipping: true, quoteToken: "old-quote" }));
      await request;
    });
    expect(result.current.selectedArea).toBeNull();
    expect(result.current.shippingFree).toBe(false);
    expect(result.current.shippingLoading).toBe(false);
  });

  it("cancels the debounce when checkout closes or unmounts", async () => {
    const { result, rerender, unmount } = setup();
    act(() => result.current.searchArea("Ungaran"));
    rerender({ open: false });
    await act(() => vi.advanceTimersByTimeAsync(400));
    expect(apiFetch).not.toHaveBeenCalled();
    rerender({ open: true });
    act(() => result.current.searchArea("Semarang"));
    unmount();
    await act(() => vi.advanceTimersByTimeAsync(400));
    expect(apiFetch).not.toHaveBeenCalled();
  });
});
