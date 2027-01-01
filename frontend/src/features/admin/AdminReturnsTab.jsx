import { AdminReturnDetail } from "./AdminReturnDetail.jsx";

import "./AdminReturnsTab.css";
import { useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { API_BASE } from "../../config/constants.js";
import { auth } from "../../services/firebaseAuth.js";
import { adminDateLabel, formatIDR } from "../../utils/general.js";
import { getReturnIssueLabel, getReturnStatusMeta } from "../orders/returnUtils.js";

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
                <AdminReturnDetail
                  request={request}
                  phoneDigits={phoneDigits}
                  canReview={canReview}
                  canDecide={canDecide}
                  canReject={canReject}
                  canComplete={canComplete}
                  draft={draft}
                  setDraft={setDraft}
                  busy={busy}
                  performAction={performAction}
                  isBusy={isBusy}
                />
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}

export { AdminReturnsTab };
