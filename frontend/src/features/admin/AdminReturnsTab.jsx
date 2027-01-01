import "./AdminReturnsTab.css";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileCheck2,
  RefreshCw,
  ShieldAlert,
  Truck,
} from "lucide-react";
import { API_BASE } from "../../config/constants.js";
import { auth } from "../../services/firebaseAuth.js";
import { adminDateLabel, formatIDR } from "../../utils/general.js";
import {
  getReturnIssueLabel,
  getReturnResolutionLabel,
  getReturnStatusMeta,
  resolveReturnEvidenceUrl,
} from "../orders/returnUtils.js";

const EMPTY_DRAFT = {
  message: "",
  resolution: "replacement",
  refundAmount: "",
  returnRequired: false,
  returnInstructions: "",
  refundReference: "",
  replacementTracking: "",
  internalNote: "",
  riskReason: "",
};

function AdminReturnsTab() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [expandedId, setExpandedId] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState("");
  const [draft, setDraft] = useState(EMPTY_DRAFT);

  const loadRequests = async () => {
    setLoading(true);
    setError("");
    try {
      const user = auth.currentUser;
      if (!user) throw new Error("Sesi admin tidak tersedia.");
      const token = await user.getIdToken();
      const response = await fetch(`${API_BASE}/api/admin/returns`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Gagal memuat komplain.");
      setRequests(Array.isArray(data.requests) ? data.requests : []);
    } catch (loadError) {
      setError(loadError.message || "Gagal memuat komplain.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const counts = useMemo(
    () => ({
      total: requests.length,
      new: requests.filter((item) => item.status === "submitted").length,
      action: requests.filter((item) => ["reviewing", "return_received"].includes(item.status))
        .length,
      waiting: requests.filter((item) =>
        ["waiting_customer", "return_in_transit"].includes(item.status)
      ).length,
    }),
    [requests]
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return requests.filter((request) => {
      const matchesStatus = statusFilter === "all" || request.status === statusFilter;
      const haystack =
        `${request.id || ""} ${request.orderId || ""} ${request.customerName || ""} ${request.customerPhone || ""} ${request.customerEmail || ""}`.toLowerCase();
      return matchesStatus && (!query || haystack.includes(query));
    });
  }, [requests, search, statusFilter]);

  const openRequest = (request) => {
    const nextId = expandedId === request.documentId ? "" : request.documentId;
    setExpandedId(nextId);
    setError("");
    setSuccess("");
    if (nextId) {
      setDraft({
        ...EMPTY_DRAFT,
        resolution: request.resolution || request.requestedResolution || "replacement",
        refundAmount: String(
          request.refundAmount || request.claimedAmount || request.orderAmount || ""
        ),
        returnRequired: request.returnRequired === true,
        returnInstructions: request.returnInstructions || "",
        riskReason: request.customerRiskReason || "",
      });
    }
  };

  const updateLocalRequest = (updated) => {
    setRequests((current) =>
      current.map((item) =>
        item.documentId === (updated.documentId || updated.orderId)
          ? {
              ...updated,
              documentId: item.documentId,
              id: updated.id || item.id,
            }
          : item
      )
    );
  };

  const performAction = async (request, action, payload = {}) => {
    const confirmationActions = {
      approve: "Setujui pengajuan ini?",
      reject: "Tolak pengajuan ini?",
      set_risk: request.customerRiskFlag
        ? "Hapus tanda risiko dari akun pelanggan ini?"
        : "Tandai akun pelanggan ini berisiko untuk evaluasi COD mendatang?",
      mark_return_received: "Tandai barang retur sudah diterima?",
      complete:
        "Tandai refund/penggantian sudah benar-benar selesai? Tindakan ini dicatat pada riwayat pelanggan.",
    };
    if (confirmationActions[action] && !window.confirm(confirmationActions[action])) {
      return;
    }

    setBusy(`${request.documentId}:${action}`);
    setError("");
    setSuccess("");
    try {
      const user = auth.currentUser;
      if (!user) throw new Error("Sesi admin tidak tersedia.");
      const token = await user.getIdToken();
      const response = await fetch(
        `${API_BASE}/api/admin/returns/${encodeURIComponent(request.orderId)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ action, ...payload }),
        }
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "Pengajuan tidak dapat diperbarui.");
      }
      if (data.request) updateLocalRequest(data.request);
      setSuccess(data.message || "Pengajuan berhasil diperbarui.");
      if (action === "save_note") {
        setDraft((current) => ({ ...current, internalNote: "" }));
      }
    } catch (actionError) {
      setError(actionError.message || "Pengajuan tidak dapat diperbarui.");
    } finally {
      setBusy("");
    }
  };

  const isBusy = (request, action) => busy === `${request.documentId}:${action}`;

  if (loading) {
    return (
      <div className="admin-returns-root">
        <p className="admin-muted">Memuat komplain dan retur...</p>
      </div>
    );
  }

  return (
    <div className="admin-returns-root">
      <div className="admin-returns-head">
        <div>
          <p>KOMPLAIN PELANGGAN</p>
          <h2>Komplain & Retur</h2>
          <span>Pemeriksaan bukti, persetujuan retur, refund, dan penggantian barang.</span>
        </div>
        <button type="button" className="admin-returns-refresh" onClick={loadRequests}>
          <RefreshCw size={13} /> Perbarui
        </button>
      </div>

      <div className="admin-returns-kpis">
        <div className="admin-return-kpi">
          <small>Total pengajuan</small>
          <b>{counts.total}</b>
        </div>
        <div className="admin-return-kpi">
          <small>Baru masuk</small>
          <b>{counts.new}</b>
        </div>
        <div className="admin-return-kpi">
          <small>Perlu tindakan admin</small>
          <b>{counts.action}</b>
        </div>
        <div className="admin-return-kpi">
          <small>Menunggu pelanggan/kurir</small>
          <b>{counts.waiting}</b>
        </div>
      </div>

      <div className="admin-return-toolbar">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Cari ID retur, pesanan, nama, WhatsApp, atau email..."
        />
        <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          <option value="all">Semua status</option>
          <option value="submitted">Diajukan</option>
          <option value="reviewing">Sedang ditinjau</option>
          <option value="waiting_customer">Menunggu pelanggan</option>
          <option value="approved">Disetujui</option>
          <option value="return_in_transit">Retur sedang dikirim</option>
          <option value="return_received">Retur diterima</option>
          <option value="rejected">Ditolak</option>
          <option value="completed">Selesai</option>
        </select>
      </div>

      {error && <div className="admin-return-alert">{error}</div>}
      {success && <div className="admin-return-success">{success}</div>}

      <div className="admin-return-list">
        {filtered.length === 0 && (
          <p className="admin-muted">
            {requests.length === 0
              ? "Belum ada pengajuan komplain."
              : "Tidak ada pengajuan yang sesuai filter."}
          </p>
        )}

        {filtered.map((request) => {
          const meta = getReturnStatusMeta(request.status, "id");
          const expanded = expandedId === request.documentId;
          const phoneDigits = String(request.customerPhone || "")
            .replace(/\D/g, "")
            .replace(/^0/, "62");
          const canReview = request.status === "submitted";
          const canDecide = ["submitted", "reviewing"].includes(request.status);
          const canReject = ["submitted", "reviewing", "waiting_customer"].includes(request.status);
          const canComplete =
            request.status === "return_received" ||
            (request.status === "approved" && request.returnRequired !== true);

          return (
            <article key={request.documentId} className="admin-return-card">
              <button
                type="button"
                className="admin-return-summary"
                onClick={() => openRequest(request)}
              >
                <span className="admin-return-summary-main">
                  <b>
                    {request.customerName || "Pelanggan"} · {request.id}
                  </b>
                  <small>
                    {request.orderId} · {getReturnIssueLabel(request.issueType, "id")}
                  </small>
                </span>
                <span className="admin-return-summary-meta">
                  <b>{formatIDR(Number(request.claimedAmount || 0))}</b>
                  <small>{adminDateLabel(request.createdAt)}</small>
                </span>
                <span
                  className="admin-return-pill"
                  style={{ color: meta.color, background: meta.tone }}
                >
                  {meta.label}
                </span>
                {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </button>

              {expanded && (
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
                        Risiko:{" "}
                        <b>{request.customerRiskFlag ? "Ditandai admin" : "Tidak ditandai"}</b>
                      </p>
                      {request.customerRiskReason && <p>{request.customerRiskReason}</p>}
                    </section>
                  </div>

                  <section className="admin-return-info-card">
                    <small>DETAIL MASALAH</small>
                    <b>{getReturnIssueLabel(request.issueType, "id")}</b>
                    <p>{request.description}</p>
                    <p style={{ marginTop: 6 }}>
                      Permintaan pelanggan:{" "}
                      <b>{getReturnResolutionLabel(request.requestedResolution, "id")}</b>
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
                    <section className="admin-return-controls">
                      <h4>Pemeriksaan dan keputusan</h4>
                      <p>
                        Refund tidak berjalan otomatis. Setelah disetujui, proses refund melalui
                        Midtrans lalu catat referensinya saat menyelesaikan pengajuan.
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
                  )}

                  {request.status === "waiting_customer" && (
                    <div className="admin-return-alert">
                      Menunggu jawaban atau bukti tambahan dari pelanggan. Setelah pelanggan
                      menjawab, status kembali menjadi Diajukan.
                    </div>
                  )}

                  {request.status === "approved" && request.returnRequired === true && (
                    <div className="admin-return-alert">
                      Retur sudah disetujui. Tunggu pelanggan memasukkan nomor resi sebelum menandai
                      barang diterima.
                    </div>
                  )}

                  {request.status === "return_in_transit" && (
                    <section className="admin-return-controls">
                      <h4>Konfirmasi barang retur</h4>
                      <p>
                        Periksa barang fisik terlebih dahulu sebelum melanjutkan ke refund atau
                        penggantian.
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
                        Pastikan refund benar-benar diproses atau barang pengganti sudah dikirim
                        sebelum menekan selesai.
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
                        Tanda risiko tersimpan pada profil pelanggan untuk pemeriksaan ketika COD
                        nanti diaktifkan.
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
                      <AlertTriangle size={12} /> Pengajuan ditolak dan alasan tersimpan pada
                      riwayat pelanggan.
                    </div>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}

export { AdminReturnsTab };
