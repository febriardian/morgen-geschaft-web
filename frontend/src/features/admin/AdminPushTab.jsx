import { useState, useEffect } from "react";
import { Bell, ChevronDown, Send, Users } from "lucide-react";
import { collection, getDocs } from "firebase/firestore";
import { API_BASE } from "../../config/constants.js";
import { db } from "../../services/firebase.js";
import { auth } from "../../services/firebaseAuth.js";
import { AdminField } from "./AdminFormDialog.jsx";

function subscriberHost(endpoint) {
  try { return new URL(endpoint).hostname; } catch { return "Browser"; }
}

export function AdminPushTab() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [url, setUrl] = useState("/id");
  const [titleEn, setTitleEn] = useState("");
  const [bodyEn, setBodyEn] = useState("");
  const [urlEn, setUrlEn] = useState("/en");
  const [language, setLanguage] = useState("id");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null);
  const [subscribers, setSubscribers] = useState([]);
  const [subsLoading, setSubsLoading] = useState(true);
  const [subsError, setSubsError] = useState(false);
  const [showSubs, setShowSubs] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const snap = await getDocs(collection(db, "push_subscriptions"));
        if (active) setSubscribers(snap.docs.map((item) => ({ id: item.id, ...item.data() })));
      } catch { if (active) setSubsError(true); }
      finally { if (active) setSubsLoading(false); }
    })();
    return () => { active = false; };
  }, []);

  const broadcast = async (event) => {
    event.preventDefault();
    if (sending) return;
    if (!title.trim() || !body.trim()) {
      setLanguage("id");
      setResult({ error: true, message: "Isi judul dan pesan Indonesia." });
      return;
    }
    setSending(true);
    setResult(null);
    try {
      const user = auth.currentUser;
      if (!user) throw new Error("Silakan masuk kembali.");
      const token = await user.getIdToken();
      const res = await fetch(`${API_BASE}/api/push/broadcast`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ title: title.trim(), body: body.trim(), url: url.trim() || "/id", titleEn: titleEn.trim(), bodyEn: bodyEn.trim(), urlEn: urlEn.trim() || "/en" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengirim. Coba lagi.");
      setResult({ error: false, message: data.message || "Notifikasi terkirim." });
      setTitle(""); setBody(""); setUrl("/id");
      setTitleEn(""); setBodyEn(""); setUrlEn("/en");
    } catch (error) {
      setResult({ error: true, message: error.message });
    } finally {
      setSending(false);
    }
  };

  const english = language === "en";
  const previewTitle = english ? titleEn || title : title;
  const previewBody = english ? bodyEn || body : body;

  return (
    <div className="admin-push">
      <div className="admin-push-recipients">
        <div><Users size={18} aria-hidden="true" /><strong>{subsLoading ? "Memuat penerima..." : subsError ? "Penerima gagal dimuat" : `${subscribers.length} penerima`}</strong></div>
        {subscribers.length > 0 && <button type="button" className="admin-form-secondary" aria-expanded={showSubs} aria-controls="admin-push-subscribers" onClick={() => setShowSubs(!showSubs)}>{showSubs ? "Tutup" : "Lihat penerima"}<ChevronDown size={14} aria-hidden="true" /></button>}
      </div>
      {showSubs && <ul id="admin-push-subscribers" className="admin-push-subscribers">
        {subscribers.map((subscriber, index) => <li key={subscriber.id}><span>{index + 1}. {subscriberHost(subscriber.endpoint)}</span><time>{subscriber.createdAt ? new Date(subscriber.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "—"}</time></li>)}
      </ul>}
      <div className="admin-push-layout">
        <form className="admin-push-compose" onSubmit={broadcast} aria-busy={sending}>
          <div className="admin-push-languages" role="group" aria-label="Bahasa pesan">
            <button type="button" aria-pressed={!english} onClick={() => setLanguage("id")}>Indonesia</button>
            <button type="button" aria-pressed={english} onClick={() => setLanguage("en")}>English <small>Opsional</small></button>
          </div>
          <AdminField label={english ? "Title" : "Judul"}>
            <input value={english ? titleEn : title} onChange={(event) => (english ? setTitleEn : setTitle)(event.target.value)} placeholder={english ? "Weekend offers" : "Promo akhir pekan"} disabled={sending} />
          </AdminField>
          <AdminField label={english ? "Message" : "Pesan"}>
            <textarea rows={4} value={english ? bodyEn : body} onChange={(event) => (english ? setBodyEn : setBody)(event.target.value)} disabled={sending} />
          </AdminField>
          <AdminField label={english ? "Destination link" : "Tautan tujuan"}>
            <input value={english ? urlEn : url} onChange={(event) => (english ? setUrlEn : setUrl)(event.target.value)} placeholder={english ? "/en/catalog" : "/id/katalog"} disabled={sending} spellCheck={false} />
          </AdminField>
          {result && <p className={`admin-push-result ${result.error ? "is-error" : ""}`} role={result.error ? "alert" : "status"}>{result.message}</p>}
          <button type="submit" className="admin-form-primary" disabled={sending}><Send size={16} aria-hidden="true" />{sending ? "Mengirim..." : "Kirim notifikasi"}</button>
        </form>
        <aside className="admin-push-preview" aria-label="Pratinjau notifikasi">
          <h3>Pratinjau</h3>
          <div className="admin-push-preview-card">
            <div className="admin-push-preview-brand"><img src="/photos/logo-512.webp" alt="" /><span>Morgen Geschäft</span><Bell size={13} aria-hidden="true" /></div>
            <strong>{previewTitle || "Judul notifikasi"}</strong>
            <p>{previewBody || "Pesan notifikasi"}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
