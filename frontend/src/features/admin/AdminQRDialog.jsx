import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Copy, Download } from "lucide-react";
import { copyTextWithFallback } from "../../utils/general.js";
import { AdminFormDialog } from "./AdminFormDialog.jsx";

export function AdminQRDialog({ title, url, filename, onClose }) {
  const [qr, setQr] = useState("");
  const [generationError, setGenerationError] = useState(false);
  const [message, setMessage] = useState(null);
  useEffect(() => {
    let active = true;
    QRCode.toDataURL(url, { width: 400, margin: 2, errorCorrectionLevel: "M" })
      .then((image) => { if (active) setQr(image); })
      .catch(() => { if (active) setGenerationError(true); });
    return () => { active = false; };
  }, [url]);

  const download = () => {
    setMessage(null);
    try {
      const link = document.createElement("a");
      link.href = qr;
      link.download = filename;
      link.click();
    } catch { setMessage({ error: true, text: "Gagal mengunduh QR. Coba lagi." }); }
  };
  const copy = async () => {
    const copied = await copyTextWithFallback(url);
    setMessage({ error: !copied, text: copied ? "Tautan disalin." : "Gagal menyalin tautan." });
  };
  return (
    <AdminFormDialog title={title} titleId="admin-qr-title" className="admin-qr-form" onClose={onClose} actions={<>
      <button type="button" className="admin-form-primary" onClick={download} disabled={!qr}><Download size={15} aria-hidden="true" />Download PNG</button>
      <button type="button" className="admin-form-secondary" onClick={copy}><Copy size={15} aria-hidden="true" />Salin tautan</button>
      <button type="button" className="admin-form-secondary" onClick={onClose}>Tutup</button>
    </>}>
      <div className="admin-qr-content">
        <img className="admin-qr-logo" src="/photos/logo-512.webp" alt="Morgen Geschäft" />
        <p data-preserve-case>{url}</p>
        {qr ? <img className="admin-qr-code" src={qr} alt={`QR ${title}`} /> : <div className="admin-qr-code admin-qr-placeholder" role={generationError ? "alert" : "status"}>{generationError ? "Gagal membuat QR." : "Memuat QR..."}</div>}
        {message && <p role={message.error ? "alert" : "status"}>{message.text}</p>}
      </div>
    </AdminFormDialog>
  );
}
