import { useEffect, useState } from "react";
import { KeyRound, Mail, Plus, ShieldCheck } from "lucide-react";
import { apiFetch } from "../../services/apiClient.js";
import { auth } from "../../services/firebaseAuth.js";
import { AdminField, AdminFormDialog } from "./AdminFormDialog.jsx";
import "./AdminAccessTab.css";

function accessConnectionError() {
  return Object.assign(new Error("Koneksi ke server terputus. Coba lagi."), { uncertain: true });
}

async function accessRequest(method = "GET", body) {
  const user = auth.currentUser;
  if (!user) throw new Error("Silakan masuk kembali.");
  const token = await user.getIdToken();
  let response;
  try {
    response = await apiFetch("/api/admin/access", {
      method,
      headers: { Authorization: `Bearer ${token}`, ...(body ? { "Content-Type": "application/json" } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
    }, { timeoutMs: 45000, expectJson: true, retryStatuses: [], allowFallback: method === "GET" });
  } catch {
    throw accessConnectionError();
  }
  const data = await response.json().catch(() => null);
  if (!data || typeof data !== "object" || Array.isArray(data)) throw accessConnectionError();
  if (!response.ok) throw new Error(data.error || "Akses admin belum dapat dimuat.");
  if (method === "GET" ? !Array.isArray(data.admins) : !data.admin?.uid || !data.admin?.email) throw accessConnectionError();
  return data;
}

function accessStatus(admin) {
  if (admin.disabled) return "Dinonaktifkan";
  if (!admin.emailVerified) return "Verifikasi email";
  if (!admin.hasAuthenticator) return "Atur Authenticator";
  return "Aktif";
}

export function AdminAccessTab() {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const [inviteError, setInviteError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    accessRequest().then((data) => { if (active) setAdmins(data.admins || []); })
      .catch((failure) => { if (active) setError(failure.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [reload]);

  const invite = async () => {
    if (saving) return;
    setSaving(true);
    setInviteError("");
    try {
      const data = await accessRequest("POST", { email: email.trim() });
      setAdmins((current) => [...current.filter((item) => item.uid !== data.admin.uid), data.admin]);
      setMessage(`Undangan dikirim ke ${data.admin.email}.`);
      setOpen(false);
      setEmail("");
    } catch (failure) {
      // A disconnected response can follow a completed invitation. Read its
      // status before allowing another attempt; never repeat the POST silently.
      if (failure.uncertain) {
        try {
          const data = await accessRequest();
          setAdmins(data.admins);
          if (data.admins.some((admin) => !admin.disabled && admin.email.toLowerCase() === email.trim().toLowerCase())) {
            setMessage("Akses sudah terdaftar. Periksa email undangan.");
            setOpen(false);
            setEmail("");
            return;
          }
        } catch { /* Keep the original connection error and the typed email. */ }
      }
      setInviteError(failure.message);
    } finally { setSaving(false); }
  };

  return (
    <div className="admin-access">
      <div className="admin-access-head">
        <div><ShieldCheck size={19} aria-hidden="true" /><span>{loading ? "Memuat admin..." : `${admins.length} admin`}</span></div>
        <button type="button" className="admin-form-primary" disabled={loading || !!error} onClick={() => { setOpen(true); setInviteError(""); setMessage(""); }}><Plus size={16} aria-hidden="true" />Tambah akses</button>
      </div>
      {error && <div className="admin-access-error"><p className="admin-push-result is-error" role="alert">{error}</p><button type="button" className="admin-form-secondary" onClick={() => setReload((value) => value + 1)}>Coba lagi</button></div>}
      {message && <p className="admin-push-result" role="status">{message}</p>}
      {!loading && !error && <div className="admin-access-list">
        {admins.map((admin) => <article key={admin.uid} className="admin-access-row">
          <Mail size={18} aria-hidden="true" />
          <div className="admin-access-email"><strong data-preserve-case>{admin.email}</strong>{admin.current && <small>Akun kamu</small>}</div>
          <span className={`admin-access-status ${accessStatus(admin) === "Aktif" ? "is-active" : ""}`}><KeyRound size={13} aria-hidden="true" />{accessStatus(admin)}</span>
        </article>)}
      </div>}
      {open && <AdminFormDialog title="Tambah akses" titleId="admin-access-title" className="admin-access-dialog" saving={saving} onClose={() => setOpen(false)} onSubmit={invite} actions={<>
        <button type="button" className="admin-form-secondary" onClick={() => setOpen(false)} disabled={saving}>Batal</button>
        <button type="submit" className="admin-form-primary" disabled={saving}>{saving ? "Mengirim..." : "Kirim undangan"}</button>
      </>}>
        <AdminField label="Email admin">
          <input type="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} placeholder="nama@email.com" autoComplete="email" />
        </AdminField>
        <p className="admin-access-note">Akses ke seluruh menu admin. Undangan dikirim lewat email.</p>
        {inviteError && <p className="admin-push-result is-error" role="alert">{inviteError}</p>}
      </AdminFormDialog>}
    </div>
  );
}
