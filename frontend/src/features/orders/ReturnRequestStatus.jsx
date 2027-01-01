import { formatReturnDate, fileValidation } from "./returnRequestHelpers.js";
import {
  AlertTriangle,
  CheckCircle2,
  ImagePlus,
  PackageCheck,
  RotateCcw,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { API_BASE } from "../../config/constants.js";
import { formatIDR } from "../../utils/general.js";
import {
  getReturnIssueLabel,
  getReturnResolutionLabel,
  getReturnStatusMeta,
  resolveReturnEvidenceUrl,
} from "./returnUtils.js";

export function ReturnRequestStatus({
  request,
  t,
  requestMeta,
  locale,
  reply,
  setReply,
  maxReplyFiles,
  setReplyFiles,
  setFeedback,
  replyFiles,
  submitReply,
  replying,
  order,
  shippingCourier,
  setShippingCourier,
  shippingTracking,
  setShippingTracking,
  submitShipment,
  savingShipment,
  feedback,
  success,
}) {
  return (
    <section className="customer-return-panel">
      <div className="customer-return-status-head">
        <div className="customer-return-title">
          <span className="customer-return-icon">
            {request.status === "completed" ? (
              <CheckCircle2 size={18} />
            ) : request.status === "return_in_transit" ? (
              <Truck size={18} />
            ) : (
              <RotateCcw size={18} />
            )}
          </span>
          <div>
            <h3>{t("Komplain & retur", "Claim & return")}</h3>
            <span className="customer-return-status-id">{request.id}</span>
          </div>
        </div>
        <span
          className="customer-return-status-pill"
          style={{
            color: requestMeta.color,
            background: requestMeta.tone,
          }}
        >
          {requestMeta.label}
        </span>
      </div>

      <div className="customer-return-status-body">
        <div className="customer-return-summary-grid">
          <div>
            <small>{t("MASALAH", "ISSUE")}</small>
            <b>{getReturnIssueLabel(request.issueType, locale)}</b>
          </div>
          <div>
            <small>{t("PERMINTAAN", "REQUESTED")}</small>
            <b>
              {getReturnResolutionLabel(request.resolution || request.requestedResolution, locale)}
            </b>
          </div>
        </div>

        {request.latestAdminMessage && (
          <div className="customer-return-message">
            <small>{t("PESAN DARI ADMIN", "MESSAGE FROM ADMIN")}</small>
            <p>{request.latestAdminMessage}</p>
          </div>
        )}

        <div className="customer-return-block">
          <h4>{t("Produk yang diajukan", "Claimed items")}</h4>
          <div className="customer-return-product-list">
            {(request.selectedItems || []).map((item) => (
              <div key={item.id}>
                <span>
                  {item.name} × {item.qty}
                </span>
                <b>{formatIDR(Number(item.claimedAmount || 0))}</b>
              </div>
            ))}
          </div>
        </div>

        {request.evidence?.length > 0 && (
          <div className="customer-return-block">
            <h4>{t("Bukti yang dikirim", "Submitted evidence")}</h4>
            <div className="customer-return-evidence-grid">
              {request.evidence.map((item, index) => {
                const url = resolveReturnEvidenceUrl(item.url, API_BASE);
                return (
                  <a
                    key={`${item.url}-${index}`}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src={url}
                      alt={t(`Bukti komplain ${index + 1}`, `Claim evidence ${index + 1}`)}
                      loading="lazy"
                    />
                  </a>
                );
              })}
            </div>
          </div>
        )}

        {request.status === "waiting_customer" && (
          <div className="customer-return-followup">
            <h4>{t("Tambahkan jawaban atau bukti", "Add a response or evidence")}</h4>
            <p>
              {t(
                "Jawab permintaan admin di atas. Pengajuan akan kembali masuk antrean pemeriksaan.",
                "Respond to the admin request above. Your claim will return to the review queue."
              )}
            </p>
            <div className="customer-return-field">
              <textarea
                value={reply}
                maxLength={1000}
                onChange={(event) => setReply(event.target.value)}
                placeholder={t("Tulis jawaban tambahan...", "Write your additional response...")}
              />
            </div>
            {maxReplyFiles > 0 && (
              <div className="customer-return-file-box">
                <label className="customer-return-file-trigger">
                  <ImagePlus size={14} />
                  {t("Tambah bukti", "Add evidence")}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={(event) => {
                      const result = fileValidation(event.target.files, maxReplyFiles);
                      setReplyFiles(result.files);
                      setFeedback(result.error);
                    }}
                  />
                </label>
                {replyFiles.length > 0 && (
                  <ul className="customer-return-file-list">
                    {replyFiles.map((file) => (
                      <li key={`${file.name}-${file.size}`}>{file.name}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
            <div className="customer-return-actions">
              <button
                type="button"
                className="customer-return-primary"
                onClick={submitReply}
                disabled={replying}
              >
                {replying ? t("Mengirim...", "Sending...") : t("Kirim jawaban", "Send response")}
              </button>
            </div>
          </div>
        )}

        {request.status === "approved" && request.returnRequired && (
          <div className="customer-return-followup">
            <h4>{t("Kirim barang retur", "Send the return")}</h4>
            <p>
              {request.returnInstructions ||
                t(
                  "Ikuti instruksi admin sebelum mengirim barang.",
                  "Follow the admin instructions before sending the item."
                )}
            </p>
            <div className="customer-return-fields">
              <div className="customer-return-field">
                <label htmlFor={`return-courier-${order.id}`}>{t("Kurir", "Courier")}</label>
                <input
                  id={`return-courier-${order.id}`}
                  value={shippingCourier}
                  maxLength={50}
                  onChange={(event) => setShippingCourier(event.target.value)}
                  placeholder="JNE / J&T / SiCepat"
                />
              </div>
              <div className="customer-return-field">
                <label htmlFor={`return-tracking-${order.id}`}>
                  {t("Nomor resi", "Tracking number")}
                </label>
                <input
                  id={`return-tracking-${order.id}`}
                  value={shippingTracking}
                  maxLength={100}
                  onChange={(event) => setShippingTracking(event.target.value)}
                  placeholder={t("Masukkan resi retur", "Enter return tracking")}
                />
              </div>
            </div>
            <div className="customer-return-actions">
              <button
                type="button"
                className="customer-return-primary"
                onClick={submitShipment}
                disabled={savingShipment}
              >
                {savingShipment
                  ? t("Menyimpan...", "Saving...")
                  : t("Simpan data pengiriman", "Save shipment")}
              </button>
            </div>
          </div>
        )}

        {request.status === "approved" && !request.returnRequired && (
          <div className="customer-return-message">
            <small>{t("TAHAP BERIKUTNYA", "NEXT STEP")}</small>
            <p>
              {t(
                "Tidak perlu mengirim barang kembali. Tim akan memproses keputusan yang telah disetujui.",
                "You do not need to send the item back. The team will process the approved resolution."
              )}
            </p>
          </div>
        )}

        {request.status === "return_in_transit" && request.returnShipment && (
          <div className="customer-return-message">
            <small>{t("PENGIRIMAN RETUR", "RETURN SHIPMENT")}</small>
            <p>
              {request.returnShipment.courier} · {request.returnShipment.trackingNumber}
            </p>
          </div>
        )}

        {request.status === "completed" && (
          <div className="customer-return-message">
            <small>{t("PENYELESAIAN", "RESOLUTION")}</small>
            <p>
              {request.resolution === "refund"
                ? t(
                    `Refund ${formatIDR(Number(request.refundAmount || 0))} telah dicatat. Referensi: ${request.refundReference || "-"}.`,
                    `A ${formatIDR(Number(request.refundAmount || 0))} refund was recorded. Reference: ${request.refundReference || "-"}.`
                  )
                : t(
                    `Barang pengganti telah dikirim. Resi: ${request.replacementTracking || "-"}.`,
                    `The replacement has been sent. Tracking: ${request.replacementTracking || "-"}.`
                  )}
            </p>
          </div>
        )}

        {(feedback || success) && (
          <p className={`customer-return-feedback ${success ? "success" : ""}`}>
            {success || feedback}
          </p>
        )}

        <div className="customer-return-block">
          <h4>{t("Riwayat pengajuan", "Claim history")}</h4>
          <div className="customer-return-timeline">
            {(request.statusHistory || [])
              .slice()
              .reverse()
              .map((entry, index) => {
                const meta = getReturnStatusMeta(entry.status, locale);
                return (
                  <div
                    key={`${entry.status}-${entry.at}-${index}`}
                    className="customer-return-history-row"
                  >
                    <div className="customer-return-history-marker">
                      <span style={{ background: meta.color }} />
                    </div>
                    <div className="customer-return-history-copy">
                      <b>{meta.label}</b>
                      {entry.note && <p>{entry.note}</p>}
                      <time>{formatReturnDate(entry.at, locale)}</time>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        <div className="customer-return-expired">
          {request.status === "rejected" ? (
            <AlertTriangle size={15} />
          ) : request.status === "completed" ? (
            <PackageCheck size={15} />
          ) : (
            <ShieldCheck size={15} />
          )}
          <span>
            {t(
              "Jangan mengirim barang kembali sebelum status disetujui dan instruksi retur tampil di halaman ini.",
              "Do not send anything back until the claim is approved and return instructions appear here."
            )}
          </span>
        </div>
      </div>
    </section>
  );
}
