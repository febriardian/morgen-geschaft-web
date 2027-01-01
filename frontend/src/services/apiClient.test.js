import { EventEmitter } from "node:events";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiFetch } from "./apiClient.js";
import { configureApiProxy } from "../../config/apiProxy.js";

vi.mock("../config/constants.js", () => ({ API_BASE: "https://api.example.test" }));
beforeEach(() => {
  vi.stubGlobal("window", { location: { hostname: "store.example.test" } });
  vi.stubGlobal("fetch", vi.fn());
});
afterEach(() => vi.unstubAllGlobals());

describe("API request fallback", () => {
  it("does not repeat an invitation POST on another origin when its response is empty", async () => {
    fetch.mockResolvedValue(new Response("", { status: 502, headers: { "Content-Type": "text/plain" } }));
    const result = await apiFetch("/api/admin/access", { method: "POST", body: JSON.stringify({ email: "member@example.test" }) }, { expectJson: true, allowFallback: false });
    expect(result.status).toBe(502);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("does not retry a POST after a network failure with an uncertain outcome", async () => {
    fetch.mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(apiFetch("/api/admin/access", { method: "POST" }, { allowFallback: false })).rejects.toThrow("Failed to fetch");
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("keeps the existing fallback for read-only API requests", async () => {
    fetch.mockResolvedValueOnce(new Response("", { status: 502 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ admins: [] }), { headers: { "Content-Type": "application/json" } }));
    const result = await apiFetch("/api/admin/access", {}, { expectJson: true });
    expect(await result.json()).toEqual({ admins: [] });
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});

describe("Local API proxy failures", () => {
  it("returns JSON when the backend connection fails", () => {
    const proxy = new EventEmitter();
    const response = { headersSent: false, writableEnded: false, writeHead: vi.fn(), end: vi.fn() };
    configureApiProxy(proxy);
    proxy.emit("error", new Error("ECONNRESET"), {}, response);
    expect(response.writeHead).toHaveBeenCalledWith(502, expect.objectContaining({ "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }));
    expect(JSON.parse(response.end.mock.calls[0][0]).code).toBe("API_UPSTREAM_UNAVAILABLE");
  });

  it("does not overwrite a response that has already ended", () => {
    const proxy = new EventEmitter();
    const response = { headersSent: true, writableEnded: true, writeHead: vi.fn(), end: vi.fn() };
    configureApiProxy(proxy);
    proxy.emit("error", new Error("ECONNRESET"), {}, response);
    expect(response.writeHead).not.toHaveBeenCalled();
    expect(response.end).not.toHaveBeenCalled();
  });
});
