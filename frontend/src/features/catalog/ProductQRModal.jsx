import { generateQRUrl, toSlug } from "../../utils/general.js";
import { useLocale } from "../../i18n/LocaleContext.jsx";

function ProductQRModal({ product, siteUrl, onClose }) {
  const { route } = useLocale();
  if (!product) return null;
  const productUrl = `${siteUrl}${route("product", { id: `${toSlug(product.name)}-${product.id}` })}`;
  const qrUrl = generateQRUrl(productUrl, 300);

  const downloadQR = async () => {
    try {
      const res = await fetch(qrUrl);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `QR-${product.name.replace(/[^a-zA-Z0-9]/g, "-")}.png`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert("Gagal download QR. Coba klik kanan gambar → Save Image.");
    }
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.5)",
        zIndex: 100,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#fff",
          maxWidth: "380px",
          width: "100%",
          padding: "28px",
          textAlign: "center",
          fontFamily: "'Work Sans', sans-serif",
        }}
      >
        <h3
          style={{
            fontFamily: "'Fraunces', serif",
            fontSize: "18px",
            color: "#162B45",
            marginBottom: "4px",
          }}
        >
          {product.name}
        </h3>
        <p
          style={{
            fontSize: "11px",
            color: "#A39E8E",
            marginBottom: "16px",
            wordBreak: "break-all",
          }}
        >
          {productUrl}
        </p>
        <img
          src={qrUrl}
          alt={`QR Code ${product.name}`}
          loading="lazy"
          style={{
            width: "200px",
            height: "200px",
            margin: "0 auto 16px",
            border: "1px solid #E3DCC9",
          }}
        />
        <p style={{ fontSize: "12px", color: "#6B6558", marginBottom: "16px" }}>
          Scan untuk langsung ke halaman produk ini
        </p>
        <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
          <button
            onClick={downloadQR}
            style={{
              background: "#1F2E22",
              color: "#F6F1E7",
              fontFamily: "'Work Sans', sans-serif",
              fontWeight: 600,
              fontSize: "13px",
              padding: "8px 20px",
              border: "none",
              cursor: "pointer",
            }}
          >
            Download PNG
          </button>
          <button
            onClick={() => {
              navigator.clipboard.writeText(productUrl);
            }}
            style={{
              border: "1px solid #E3DCC9",
              background: "#fff",
              fontFamily: "'Work Sans', sans-serif",
              fontSize: "13px",
              padding: "8px 20px",
              cursor: "pointer",
              color: "#6B6558",
            }}
          >
            Copy URL
          </button>
          <button
            onClick={onClose}
            style={{
              border: "1px solid #E3DCC9",
              background: "#fff",
              fontFamily: "'Work Sans', sans-serif",
              fontSize: "13px",
              padding: "8px 20px",
              cursor: "pointer",
              color: "#6B6558",
            }}
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}

export { ProductQRModal };
