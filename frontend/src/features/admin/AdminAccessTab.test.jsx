import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AdminAccessTab } from "./AdminAccessTab.jsx";
import { apiFetch } from "../../services/apiClient.js";

vi.mock("../../services/apiClient.js", () => ({ apiFetch: vi.fn() }));
vi.mock("../../services/firebaseAuth.js", () => ({ auth: { currentUser: { getIdToken: async () => "fixture-token" } } }));

const manager = { uid: "admin-1", email: "owner@example.test", current: true, emailVerified: true, hasAuthenticator: true };
const response = (data, ok = true) => ({ ok, json: async () => data });
afterEach(cleanup);
beforeEach(() => { vi.resetAllMocks(); apiFetch.mockResolvedValue(response({ admins: [manager] })); });

describe("Admin access", () => {
  it("lists existing admins without sending an invitation when the menu opens", async () => {
    render(<AdminAccessTab />);
    expect(await screen.findByText(manager.email)).toBeTruthy();
    expect(screen.getByText("Akun kamu")).toBeTruthy();
    expect(screen.getByText("Aktif")).toBeTruthy();
    expect(apiFetch).toHaveBeenCalledTimes(1);
    expect(apiFetch.mock.calls[0][1].method).toBe("GET");
    expect(apiFetch.mock.calls[0][1].headers.Authorization).toBe("Bearer fixture-token");
  });

  it("sends an email invitation and adds the returned account without replacing the current session", async () => {
    const invited = { uid: "admin-2", email: "member@example.test", emailVerified: false, hasAuthenticator: false };
    apiFetch.mockResolvedValueOnce(response({ admins: [manager] })).mockResolvedValueOnce(response({ admin: invited }));
    render(<AdminAccessTab />);
    await screen.findByText(manager.email);
    fireEvent.click(screen.getByRole("button", { name: "Tambah akses" }));
    fireEvent.change(screen.getByLabelText("Email admin"), { target: { value: "member@example.test" } });
    fireEvent.click(screen.getByRole("button", { name: "Kirim undangan" }));
    expect(await screen.findByText(invited.email)).toBeTruthy();
    expect(screen.getByText(manager.email)).toBeTruthy();
    expect(screen.getByText("Verifikasi email")).toBeTruthy();
    expect(screen.queryByRole("dialog")).toBeNull();
    const request = apiFetch.mock.calls[1];
    expect(request[0]).toBe("/api/admin/access");
    expect(request[1].method).toBe("POST");
    expect(JSON.parse(request[1].body)).toEqual({ email: invited.email });
  });

  it("preserves the typed email when the server refuses the invitation", async () => {
    apiFetch.mockResolvedValueOnce(response({ admins: [manager] })).mockResolvedValueOnce(response({ error: "Email ini sudah memiliki akses admin." }, false));
    render(<AdminAccessTab />);
    await screen.findByText(manager.email);
    fireEvent.click(screen.getByRole("button", { name: "Tambah akses" }));
    fireEvent.change(screen.getByLabelText("Email admin"), { target: { value: "owner@example.test" } });
    fireEvent.click(screen.getByRole("button", { name: "Kirim undangan" }));
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByLabelText("Email admin").value).toBe(manager.email);
    expect(screen.getByRole("button", { name: "Kirim undangan" }).disabled).toBe(false);
  });

  it("requires an email and does not send after cancellation", async () => {
    render(<AdminAccessTab />);
    await screen.findByText(manager.email);
    fireEvent.click(screen.getByRole("button", { name: "Tambah akses" }));
    fireEvent.click(screen.getByRole("button", { name: "Kirim undangan" }));
    expect(apiFetch).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(apiFetch).toHaveBeenCalledTimes(1);
  });

  it("allows retrying a failed list request and prevents sending duplicate submissions", async () => {
    let complete;
    apiFetch.mockRejectedValueOnce(new Error("Koneksi terputus.")).mockResolvedValueOnce(response({ admins: [manager] })).mockImplementationOnce(() => new Promise((resolve) => { complete = resolve; }));
    render(<AdminAccessTab />);
    await screen.findByRole("alert");
    fireEvent.click(screen.getByRole("button", { name: "Coba lagi" }));
    await screen.findByText(manager.email);
    fireEvent.click(screen.getByRole("button", { name: "Tambah akses" }));
    fireEvent.change(screen.getByLabelText("Email admin"), { target: { value: "new@example.test" } });
    fireEvent.click(screen.getByRole("button", { name: "Kirim undangan" }));
    await waitFor(() => expect(apiFetch).toHaveBeenCalledTimes(3));
    fireEvent.click(screen.getByRole("button", { name: "Mengirim..." }));
    expect(apiFetch).toHaveBeenCalledTimes(3);
    complete(response({ error: "Gagal mengirim." }, false));
    await screen.findByRole("alert");
  });

  it("keeps the email and reports a connection failure when the proxy returns an empty response", async () => {
    apiFetch.mockResolvedValueOnce(response({ admins: [manager] }))
      .mockResolvedValueOnce({ ok: false, status: 500, json: async () => { throw new SyntaxError("Unexpected end of JSON input"); } })
      .mockResolvedValueOnce(response({ admins: [manager] }));
    render(<AdminAccessTab />);
    await screen.findByText(manager.email);
    fireEvent.click(screen.getByRole("button", { name: "Tambah akses" }));
    fireEvent.change(screen.getByLabelText("Email admin"), { target: { value: "member@example.test" } });
    fireEvent.click(screen.getByRole("button", { name: "Kirim undangan" }));
    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toBe("Koneksi ke server terputus. Coba lagi.");
    expect(screen.getByLabelText("Email admin").value).toBe("member@example.test");
    expect(apiFetch.mock.calls.filter((call) => call[1].method === "POST")).toHaveLength(1);
    expect(apiFetch.mock.calls[1][2].allowFallback).toBe(false);
  });

  it("checks the current status after a lost response and avoids resending an already completed invitation", async () => {
    const invited = { uid: "admin-2", email: "member@example.test", emailVerified: false, hasAuthenticator: false };
    apiFetch.mockResolvedValueOnce(response({ admins: [manager] }))
      .mockResolvedValueOnce({ ok: true, status: 201, json: async () => { throw new SyntaxError("Unexpected end of JSON input"); } })
      .mockResolvedValueOnce(response({ admins: [manager, invited] }));
    render(<AdminAccessTab />);
    await screen.findByText(manager.email);
    fireEvent.click(screen.getByRole("button", { name: "Tambah akses" }));
    fireEvent.change(screen.getByLabelText("Email admin"), { target: { value: invited.email } });
    fireEvent.click(screen.getByRole("button", { name: "Kirim undangan" }));
    expect(await screen.findByRole("status")).toBeTruthy();
    expect(screen.getByText(invited.email)).toBeTruthy();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(apiFetch.mock.calls.filter((call) => call[1].method === "POST")).toHaveLength(1);
  });

  it("rejects an empty successful list response instead of displaying a false empty list", async () => {
    apiFetch.mockResolvedValueOnce(response({}));
    render(<AdminAccessTab />);
    expect((await screen.findByRole("alert")).textContent).toBe("Koneksi ke server terputus. Coba lagi.");
    expect(screen.getByRole("button", { name: "Tambah akses" }).disabled).toBe(true);
  });
});
