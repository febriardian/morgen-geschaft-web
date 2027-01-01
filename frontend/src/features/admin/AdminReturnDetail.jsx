import { AdminReturnControls } from "./AdminReturnControls.jsx";
import { AlertTriangle, CheckCircle2, ExternalLink, ShieldAlert, Truck } from "lucide-react";
import { API_BASE } from "../../config/constants.js";
import { adminDateLabel, formatIDR } from "../../utils/general.js";
import {
  getReturnIssueLabel,
  getReturnResolutionLabel,
  getReturnStatusMeta,
  resolveReturnEvidenceUrl,
} from "../orders/returnUtils.js";

export function AdminReturnDetail({
  request,
  phoneDigits,
  canReview,
  canDecide,
  canReject,
  canComplete,
  draft,
  setDraft,
  busy,
  performAction,
  isBusy,
}) {
  return (
    <div className="admin-return-detail">
      <div className="admin-return-detail-grid">
        <section className="admin-return-info-card">
          <small>PELANGGAN</small>
          <b>{request.customerName || "-"}</b>
          <p>{request.customerPhone || "-"}</p>
          <p>{request.customerEmail || "-"}</p>
          {phoneDigits && (
            <a
              className="admin-return-contact"
              href={`https://wa.me/${phoneDigits}?text=${encodeURIComponent(`Halo ${request.customerName || ""}, kami dari Morgen Geschäft terkait pengajuan ${request.id} untuk pesanan ${request.orderId}.`)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Hubungi WhatsApp <ExternalLink size={10} />
            </a>
          )}
        </section>
        <section className="admin-return-info-card">
          <small>NILAI</small>
          <p>
            Total pesanan: <b>{formatIDR(Number(request.orderAmount || 0))}</b>
          </p>
          <p>
            Produk diajukan: <b>{formatIDR(Number(request.claimedAmount || 0))}</b>
          </p>
          {request.refundAmount > 0 && (
            <p>
              Refund disetujui: <b>{formatIDR(Number(request.refundAmount))}</b>
            </p>
          )}
        </section>
        <section className="admin-return-info-card">
          <small>RIWAYAT AKUN</small>
          <p>
            Pengajuan tercatat: <b>{request.customerComplaintCount || 1}</b>
          </p>
          <p>
            Risiko: <b>{request.customerRiskFlag ? "Ditandai admin" : "Tidak ditandai"}</b>
          </p>
          {request.customerRiskReason && <p>{request.customerRiskReason}</p>}
        </section>
      </div>

      <section className="admin-return-info-card">
        <small>DETAIL MASALAH</small>
        <b>{getReturnIssueLabel(request.issueType, "id")}</b>
        <p>{request.description}</p>
        <p style={{ marginTop: 6 }}>
          Permintaan pelanggan: <b>{getReturnResolutionLabel(request.requestedResolution, "id")}</b>
        </p>
      </section>

      <section className="admin-return-info-card">
        <small>PRODUK DIAJUKAN</small>
        <div className="admin-return-items">
          {(request.selectedItems || []).map((item) => (
            <div key={item.id} className="admin-return-item">
              <span>
                {item.name} · {item.qty} dari {item.orderedQty}
              </span>
              <b>{formatIDR(Number(item.claimedAmount || 0))}</b>
            </div>
          ))}
        </div>
      </section>

      {request.evidence?.length > 0 && (
        <section className="admin-return-info-card">
          <small>BUKTI FOTO ({request.evidence.length})</small>
          <div className="admin-return-evidence">
            {request.evidence.map((item, index) => {
              const url = resolveReturnEvidenceUrl(item.url, API_BASE);
              return (
                <a
                  key={`${item.url}-${index}`}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img src={url} alt={`Bukti ${index + 1}`} loading="lazy" />
                </a>
              );
            })}
          </div>
        </section>
      )}

      {request.latestAdminMessage && (
        <div className="admin-return-admin-message">
          <b>Pesan terakhir kepada pelanggan:</b> {request.latestAdminMessage}
        </div>
      )}

      {request.returnShipment && (
        <section className="admin-return-info-card">
          <small>PENGIRIMAN RETUR</small>
          <p>
            Kurir: <b>{request.returnShipment.courier || "-"}</b>
          </p>
          <p>
            Resi: <b>{request.returnShipment.trackingNumber || "-"}</b>
          </p>
          <p>
            Dikirim: <b>{adminDateLabel(request.returnShipment.submittedAt)}</b>
          </p>
          {request.returnShipment.receivedAt && (
            <p>
              Diterima: <b>{adminDateLabel(request.returnShipment.receivedAt)}</b>
            </p>
          )}
        </section>
      )}

      {(canReview || canDecide || canReject) && (
        <AdminReturnControls
          request={request}
          canReview={canReview}
          canDecide={canDecide}
          canReject={canReject}
          draft={draft}
          setDraft={setDraft}
          busy={busy}
          performAction={performAction}
          isBusy={isBusy}
        />
      )}

      {request.status === "waiting_customer" && (
        <div className="admin-return-alert">
          Menunggu jawaban atau bukti tambahan dari pelanggan. Setelah pelanggan menjawab, status
          kembali menjadi Diajukan.
        </div>
      )}

      {request.status === "approved" && request.returnRequired === true && (
        <div className="admin-return-alert">
          Retur sudah disetujui. Tunggu pelanggan memasukkan nomor resi sebelum menandai barang
          diterima.
        </div>
      )}

      {request.status === "return_in_transit" && (
        <section className="admin-return-controls">
          <h4>Konfirmasi barang retur</h4>
          <p>
            Periksa barang fisik terlebih dahulu sebelum melanjutkan ke refund atau penggantian.
          </p>
          <div className="admin-return-actions">
            <button
              type="button"
              className="primary"
              disabled={Boolean(busy)}
              onClick={() => performAction(request, "mark_return_received")}
            >
              <Truck size={12} /> Tandai retur diterima
            </button>
          </div>
        </section>
      )}

      {canComplete && (
        <section className="admin-return-controls">
          <h4>Selesaikan pengajuan</h4>
          <p>
            Pastikan refund benar-benar diproses atau barang pengganti sudah dikirim sebelum menekan
            selesai.
          </p>
          <div className="admin-return-control-grid">
            {request.resolution === "refund" ? (
              <div className="admin-return-control">
                <label>Referensi refund Midtrans/bank</label>
                <input
                  value={draft.refundReference}
                  maxLength={120}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      refundReference: event.target.value,
                    }))
                  }
                  placeholder="Contoh: MID-REF-..."
                />
              </div>
            ) : (
              <div className="admin-return-control">
                <label>Nomor resi barang pengganti</label>
                <input
                  value={draft.replacementTracking}
                  maxLength={120}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      replacementTracking: event.target.value,
                    }))
                  }
                  placeholder="Masukkan nomor resi"
                />
              </div>
            )}
            <div className="admin-return-control full">
              <label>Pesan penyelesaian (opsional)</label>
              <textarea
                value={draft.message}
                maxLength={1000}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    message: event.target.value,
                  }))
                }
              />
            </div>
          </div>
          <div className="admin-return-actions">
            <button
              type="button"
              className="primary"
              disabled={Boolean(busy)}
              onClick={() =>
                performAction(request, "complete", {
                  message: draft.message,
                  refundReference: draft.refundReference,
                  replacementTracking: draft.replacementTracking,
                })
              }
            >
              <CheckCircle2 size={12} /> Tandai selesai
            </button>
          </div>
        </section>
      )}

      <div className="admin-return-operational-grid">
        <section className="admin-return-controls">
          <h4>Catatan internal</h4>
          <p>Catatan ini hanya terlihat admin dan tidak dikirim kepada pelanggan.</p>
          <div className="admin-return-control">
            <textarea
              value={draft.internalNote}
              maxLength={1000}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  internalNote: event.target.value,
                }))
              }
              placeholder="Hasil pemeriksaan, komunikasi, atau pertimbangan..."
            />
          </div>
          <div className="admin-return-actions">
            <button
              type="button"
              disabled={Boolean(busy)}
              onClick={() =>
                performAction(request, "save_note", {
                  internalNote: draft.internalNote,
                })
              }
            >
              Simpan catatan
            </button>
          </div>
          {request.internalNotes?.length > 0 && (
            <div className="admin-return-notes">
              {request.internalNotes
                .slice()
                .reverse()
                .slice(0, 5)
                .map((note, index) => (
                  <div key={`${note.at}-${index}`} className="admin-return-note-row">
                    <p>{note.note}</p>
                    <small>
                      {note.admin || "admin"} · {adminDateLabel(note.at)}
                    </small>
                  </div>
                ))}
            </div>
          )}
        </section>

        <section className="admin-return-controls">
          <h4>Perlindungan COD mendatang</h4>
          <p>
            Tanda risiko tersimpan pada profil pelanggan untuk pemeriksaan ketika COD nanti
            diaktifkan.
          </p>
          <div className="admin-return-control">
            <label>Alasan tanda risiko</label>
            <textarea
              value={draft.riskReason}
              maxLength={500}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  riskReason: event.target.value,
                }))
              }
              placeholder="Gunakan hanya jika ada pola penyalahgunaan yang jelas."
            />
          </div>
          <div className="admin-return-actions">
            <button
              type="button"
              className={request.customerRiskFlag ? "" : "danger"}
              disabled={Boolean(busy)}
              onClick={() =>
                performAction(request, "set_risk", {
                  riskFlag: !request.customerRiskFlag,
                  riskReason: request.customerRiskFlag ? "" : draft.riskReason,
                })
              }
            >
              <ShieldAlert size={12} />
              {request.customerRiskFlag ? "Hapus tanda risiko" : "Tandai akun berisiko"}
            </button>
          </div>
        </section>
      </div>

      <section className="admin-return-info-card">
        <small>RIWAYAT STATUS</small>
        <div className="admin-return-history">
          {(request.statusHistory || [])
            .slice()
            .reverse()
            .map((entry, index) => {
              const historyMeta = getReturnStatusMeta(entry.status, "id");
              return (
                <div key={`${entry.at}-${index}`} className="admin-return-history-row">
                  <b style={{ color: historyMeta.color }}>{historyMeta.label}</b>
                  {entry.publicNote && <p>{entry.publicNote}</p>}
                  <small>
                    {entry.actor || "system"} · {adminDateLabel(entry.at)}
                  </small>
                </div>
              );
            })}
        </div>
      </section>

      {request.status === "completed" && (
        <div className="admin-return-success">
          <CheckCircle2 size={12} /> Pengajuan selesai.{" "}
          {request.resolution === "refund"
            ? `Referensi refund: ${request.refundReference || "-"}`
            : `Resi penggantian: ${request.replacementTracking || "-"}`}
        </div>
      )}

      {request.status === "rejected" && (
        <div className="admin-return-alert">
          <AlertTriangle size={12} /> Pengajuan ditolak dan alasan tersimpan pada riwayat pelanggan.
        </div>
      )}
    </div>
  );
}
