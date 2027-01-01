import { CheckCircle2, FileCheck2 } from "lucide-react";

export function AdminReturnControls({
  request,
  canReview,
  canDecide,
  canReject,
  draft,
  setDraft,
  busy,
  performAction,
  isBusy,
}) {
  return (
    <section className="admin-return-controls">
      <h4>Pemeriksaan dan keputusan</h4>
      <p>
        Refund tidak berjalan otomatis. Setelah disetujui, proses refund melalui Midtrans lalu catat
        referensinya saat menyelesaikan pengajuan.
      </p>
      <div className="admin-return-control-grid">
        <div className="admin-return-control">
          <label>Keputusan</label>
          <select
            value={draft.resolution}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                resolution: event.target.value,
              }))
            }
          >
            <option value="replacement">Penggantian barang</option>
            <option value="refund">Refund</option>
          </select>
        </div>
        {draft.resolution === "refund" && (
          <div className="admin-return-control">
            <label>Nominal refund</label>
            <input
              type="number"
              min="1"
              max={Number(request.orderAmount || 0)}
              value={draft.refundAmount}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  refundAmount: event.target.value,
                }))
              }
            />
          </div>
        )}
        <div className="admin-return-control full">
          <label>Pesan untuk pelanggan</label>
          <textarea
            value={draft.message}
            maxLength={1000}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                message: event.target.value,
              }))
            }
            placeholder="Wajib untuk permintaan bukti dan penolakan; opsional untuk persetujuan."
          />
        </div>
        <label className="admin-return-checkbox">
          <input
            type="checkbox"
            checked={draft.returnRequired}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                returnRequired: event.target.checked,
              }))
            }
          />
          Pelanggan wajib mengirim barang kembali
        </label>
        {draft.returnRequired && (
          <div className="admin-return-control full">
            <label>Instruksi dan alamat retur</label>
            <textarea
              value={draft.returnInstructions}
              maxLength={1200}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  returnInstructions: event.target.value,
                }))
              }
              placeholder="Tuliskan alamat, penerima, ketentuan kemasan, dan batas pengiriman."
            />
          </div>
        )}
      </div>
      <div className="admin-return-actions">
        {canReview && (
          <button
            type="button"
            className="primary"
            disabled={Boolean(busy)}
            onClick={() => performAction(request, "start_review")}
          >
            <FileCheck2 size={12} />
            {isBusy(request, "start_review") ? "Memproses..." : "Mulai tinjau"}
          </button>
        )}
        {canDecide && (
          <>
            <button
              type="button"
              className="warning"
              disabled={Boolean(busy)}
              onClick={() =>
                performAction(request, "request_info", {
                  message: draft.message,
                })
              }
            >
              Minta bukti tambahan
            </button>
            <button
              type="button"
              className="primary"
              disabled={Boolean(busy)}
              onClick={() =>
                performAction(request, "approve", {
                  message: draft.message,
                  resolution: draft.resolution,
                  refundAmount: Number(draft.refundAmount || 0),
                  returnRequired: draft.returnRequired,
                  returnInstructions: draft.returnInstructions,
                })
              }
            >
              <CheckCircle2 size={12} /> Setujui
            </button>
          </>
        )}
        {canReject && (
          <button
            type="button"
            className="danger"
            disabled={Boolean(busy)}
            onClick={() =>
              performAction(request, "reject", {
                message: draft.message,
              })
            }
          >
            Tolak dengan alasan
          </button>
        )}
      </div>
    </section>
  );
}
