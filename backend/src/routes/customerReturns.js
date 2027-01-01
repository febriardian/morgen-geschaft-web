import { Router } from "express";
import { getAdminDb } from "../config/firebaseAdmin.js";
import {
  rateLimit,
  returnEvidenceRateLimit,
  returnSubmitRateLimit,
} from "../middleware/rateLimiter.js";
import { log } from "../services/logger.js";
import {
  getReturnEligibility,
  isRequestedReturnResolution,
  isReturnIssueType,
  normalizePhone,
  parseClaimedItems,
  resolveReturnStatusTransition,
  returnRequestId,
  serializePublicReturnRequest,
} from "../services/returnRequests.js";
import {
  MAX_EVIDENCE_FILES,
  MAX_TOTAL_EVIDENCE_FILES,
  evidenceUpload,
  routeError,
  cleanText,
  safeOrderId,
  riskProfileId,
  cleanupUncommittedEvidence,
  verifyEvidenceFiles,
  storeEvidence,
  statusPublicNote,
  notifyReturnStatus,
  getOwnedOrder,
} from "./returnRouteHelpers.js";

const router = Router();

router.post(
  "/api/returns",
  returnSubmitRateLimit,
  evidenceUpload.array("evidence", MAX_EVIDENCE_FILES),
  async (req, res) => {
    const uploadedFiles = req.files || [];
    let storedEvidence = [];
    let evidenceCommitted = false;
    try {
      const orderId = safeOrderId(req.body?.orderId);
      const phone = String(req.body?.phone || "");
      if (normalizePhone(phone).length < 9) {
        throw routeError("Nomor WhatsApp tidak valid.");
      }

      const issueType = String(req.body?.issueType || "");
      if (!isReturnIssueType(issueType)) {
        throw routeError("Jenis masalah tidak valid.");
      }
      const requestedResolution = String(req.body?.requestedResolution || "");
      if (!isRequestedReturnResolution(requestedResolution)) {
        throw routeError("Pilihan penyelesaian tidak valid.");
      }
      if (String(req.body?.policyAccepted || "") !== "true") {
        throw routeError("Persetujuan kebijakan komplain wajib dicentang.");
      }

      const description = cleanText(req.body?.description, {
        label: "Penjelasan",
        min: 20,
        max: 1500,
      });
      if (uploadedFiles.length < 1) {
        throw routeError("Unggah minimal satu foto bukti.", 400, "EVIDENCE_REQUIRED");
      }
      await verifyEvidenceFiles(uploadedFiles);

      const db = getAdminDb();
      const { ref: orderRef, order } = await getOwnedOrder(req, db, orderId, phone);
      const requestRef = db.collection("returnRequests").doc(orderId);
      const existingSnapshot = await requestRef.get();
      const eligibility = getReturnEligibility(
        order,
        existingSnapshot.exists ? existingSnapshot.data() : null
      );
      if (!eligibility.eligible) {
        const messages = {
          already_submitted: "Pesanan ini sudah memiliki pengajuan komplain.",
          not_delivered: "Komplain produk dapat diajukan setelah pesanan berstatus sampai.",
          delivery_time_missing: "Waktu penerimaan pesanan belum tercatat. Hubungi admin.",
          window_expired: "Batas pengajuan 3×24 jam setelah pesanan diterima sudah berakhir.",
        };
        throw routeError(
          messages[eligibility.reason] || "Pesanan belum memenuhi syarat pengajuan.",
          409,
          eligibility.reason.toUpperCase()
        );
      }

      const claimed = parseClaimedItems(req.body?.selectedItems, order.items);
      const customerPhoneNormalized = normalizePhone(order.customerPhone);
      const [priorRequests, riskProfileSnapshot] = await Promise.all([
        db
          .collection("returnRequests")
          .where("customerPhoneNormalized", "==", customerPhoneNormalized)
          .limit(20)
          .get(),
        db.collection("customerRiskProfiles").doc(riskProfileId(customerPhoneNormalized)).get(),
      ]);
      storedEvidence = await storeEvidence(uploadedFiles, "initial");
      const now = new Date().toISOString();
      const requestId = returnRequestId(orderId);
      const request = {
        id: requestId,
        orderId,
        status: "submitted",
        issueType,
        description,
        requestedResolution,
        resolution: "",
        selectedItems: claimed.items,
        claimedAmount: claimed.claimedAmount,
        orderAmount: Number(order.amount || 0),
        evidence: storedEvidence,
        customerReplies: [],
        customerName: String(order.customerName || "").slice(0, 150),
        customerPhone: String(order.customerPhone || "").slice(0, 40),
        customerPhoneNormalized,
        customerEmail: String(order.customerEmail || "").slice(0, 200),
        customerComplaintCount: priorRequests.size + 1,
        customerRiskFlag:
          riskProfileSnapshot.exists && riskProfileSnapshot.data()?.riskFlag === true,
        customerRiskReason: riskProfileSnapshot.exists
          ? String(riskProfileSnapshot.data()?.reason || "").slice(0, 500)
          : "",
        latestAdminMessage: "",
        returnRequired: false,
        returnInstructions: "",
        refundAmount: 0,
        statusHistory: [
          {
            status: "submitted",
            at: now,
            actor: "customer",
            publicNote: statusPublicNote("submitted"),
          },
        ],
        createdAt: now,
        updatedAt: now,
      };

      await db.runTransaction(async (transaction) => {
        const [freshOrderSnapshot, freshRequestSnapshot] = await Promise.all([
          transaction.get(orderRef),
          transaction.get(requestRef),
        ]);
        if (!freshOrderSnapshot.exists) {
          throw routeError("Pesanan tidak ditemukan.", 404, "ORDER_NOT_FOUND");
        }
        if (freshRequestSnapshot.exists) {
          throw routeError(
            "Pesanan ini sudah memiliki pengajuan komplain.",
            409,
            "ALREADY_SUBMITTED"
          );
        }
        const freshEligibility = getReturnEligibility(freshOrderSnapshot.data());
        if (!freshEligibility.eligible) {
          throw routeError(
            "Masa pengajuan sudah berakhir atau status pesanan berubah.",
            409,
            "NOT_ELIGIBLE"
          );
        }
        transaction.create(requestRef, request);
        transaction.update(orderRef, {
          returnRequestId: requestId,
          returnStatus: "submitted",
          returnRequestedAt: now,
          updatedAt: now,
        });
      });
      evidenceCommitted = true;

      void notifyReturnStatus(request, "submitted");
      return res.status(201).json({
        message: "Pengajuan komplain berhasil dikirim.",
        returnRequest: serializePublicReturnRequest(orderId, request),
      });
    } catch (error) {
      if (!evidenceCommitted) {
        await cleanupUncommittedEvidence(storedEvidence, uploadedFiles);
      }
      log("warn", "returns", "create return request failed", {
        error: error.message,
        code: error.code || "",
      });
      return res.status(error.statusCode || 500).json({
        error: error.statusCode ? error.message : "Gagal mengirim pengajuan. Coba lagi sebentar.",
        code: error.code || "RETURN_CREATE_FAILED",
      });
    }
  }
);

router.post(
  "/api/returns/:orderId/response",
  returnEvidenceRateLimit,
  evidenceUpload.array("evidence", MAX_EVIDENCE_FILES),
  async (req, res) => {
    const uploadedFiles = req.files || [];
    let storedEvidence = [];
    let evidenceCommitted = false;
    try {
      const orderId = safeOrderId(req.params.orderId);
      const phone = String(req.body?.phone || "");
      const messageRaw = String(req.body?.message || "").trim();
      if (!messageRaw && uploadedFiles.length === 0) {
        throw routeError("Isi jawaban atau unggah bukti tambahan.");
      }
      const message = messageRaw
        ? cleanText(messageRaw, { label: "Jawaban", min: 5, max: 1000 })
        : "";
      await verifyEvidenceFiles(uploadedFiles);

      const db = getAdminDb();
      await getOwnedOrder(req, db, orderId, phone);
      const requestRef = db.collection("returnRequests").doc(orderId);
      const initialSnapshot = await requestRef.get();
      if (!initialSnapshot.exists) {
        throw routeError("Pengajuan tidak ditemukan.", 404, "RETURN_NOT_FOUND");
      }
      const initialRequest = initialSnapshot.data();
      if (!resolveReturnStatusTransition(initialRequest.status, "customer_response")) {
        throw routeError(
          "Pengajuan ini sedang tidak menunggu jawaban pelanggan.",
          409,
          "INVALID_RETURN_STATUS"
        );
      }
      if (
        (initialRequest.evidence?.length || 0) + uploadedFiles.length >
        MAX_TOTAL_EVIDENCE_FILES
      ) {
        throw routeError(`Total bukti maksimal ${MAX_TOTAL_EVIDENCE_FILES} foto.`);
      }

      storedEvidence = await storeEvidence(uploadedFiles, "customer_response");
      const now = new Date().toISOString();
      let updatedRequest;

      await db.runTransaction(async (transaction) => {
        const freshSnapshot = await transaction.get(requestRef);
        if (!freshSnapshot.exists) {
          throw routeError("Pengajuan tidak ditemukan.", 404, "RETURN_NOT_FOUND");
        }
        const fresh = freshSnapshot.data();
        const nextStatus = resolveReturnStatusTransition(fresh.status, "customer_response");
        if (!nextStatus) {
          throw routeError(
            "Status pengajuan sudah berubah. Muat ulang halaman.",
            409,
            "INVALID_RETURN_STATUS"
          );
        }
        if ((fresh.evidence?.length || 0) + storedEvidence.length > MAX_TOTAL_EVIDENCE_FILES) {
          throw routeError(`Total bukti maksimal ${MAX_TOTAL_EVIDENCE_FILES} foto.`);
        }

        const reply = {
          message,
          evidence: storedEvidence,
          createdAt: now,
        };
        updatedRequest = {
          ...fresh,
          status: nextStatus,
          evidence: [...(fresh.evidence || []), ...storedEvidence],
          customerReplies: [...(fresh.customerReplies || []), reply],
          latestCustomerResponseAt: now,
          updatedAt: now,
          statusHistory: [
            ...(fresh.statusHistory || []),
            {
              status: nextStatus,
              at: now,
              actor: "customer",
              publicNote: "Jawaban dan bukti tambahan telah dikirim.",
            },
          ],
        };
        transaction.update(requestRef, updatedRequest);
        transaction.update(db.collection("orders").doc(orderId), {
          returnStatus: nextStatus,
          updatedAt: now,
        });
      });
      evidenceCommitted = true;

      void notifyReturnStatus(updatedRequest, "submitted");
      return res.status(200).json({
        message: "Jawaban tambahan berhasil dikirim.",
        returnRequest: serializePublicReturnRequest(orderId, updatedRequest),
      });
    } catch (error) {
      if (!evidenceCommitted) {
        await cleanupUncommittedEvidence(storedEvidence, uploadedFiles);
      }
      log("warn", "returns", "customer response failed", {
        error: error.message,
        code: error.code || "",
      });
      return res.status(error.statusCode || 500).json({
        error: error.statusCode ? error.message : "Gagal mengirim jawaban tambahan.",
        code: error.code || "RETURN_RESPONSE_FAILED",
      });
    }
  }
);

router.post("/api/returns/:orderId/shipment", rateLimit, async (req, res) => {
  try {
    const orderId = safeOrderId(req.params.orderId);
    const phone = String(req.body?.phone || "");
    const courier = cleanText(req.body?.courier, {
      label: "Nama kurir",
      min: 2,
      max: 50,
    });
    const trackingNumber = String(req.body?.trackingNumber || "").trim();
    if (
      trackingNumber.length < 4 ||
      trackingNumber.length > 100 ||
      !/^[A-Za-z0-9._/ -]+$/.test(trackingNumber)
    ) {
      throw routeError("Nomor resi retur tidak valid.");
    }

    const db = getAdminDb();
    await getOwnedOrder(req, db, orderId, phone);
    const requestRef = db.collection("returnRequests").doc(orderId);
    const now = new Date().toISOString();
    let updatedRequest;

    await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(requestRef);
      if (!snapshot.exists) {
        throw routeError("Pengajuan tidak ditemukan.", 404, "RETURN_NOT_FOUND");
      }
      const request = snapshot.data();
      const nextStatus = resolveReturnStatusTransition(request.status, "submit_return_shipment");
      if (!nextStatus || request.returnRequired !== true) {
        throw routeError(
          "Barang belum boleh dikirim balik atau status pengajuan sudah berubah.",
          409,
          "RETURN_NOT_AUTHORIZED"
        );
      }

      updatedRequest = {
        ...request,
        status: nextStatus,
        returnShipment: {
          courier,
          trackingNumber,
          submittedAt: now,
          receivedAt: "",
        },
        updatedAt: now,
        statusHistory: [
          ...(request.statusHistory || []),
          {
            status: nextStatus,
            at: now,
            actor: "customer",
            publicNote: `Resi retur ${trackingNumber} telah dikirim.`,
          },
        ],
      };
      transaction.update(requestRef, updatedRequest);
      transaction.update(db.collection("orders").doc(orderId), {
        returnStatus: nextStatus,
        updatedAt: now,
      });
    });

    void notifyReturnStatus(updatedRequest, "return_in_transit");
    return res.status(200).json({
      message: "Data pengiriman retur berhasil disimpan.",
      returnRequest: serializePublicReturnRequest(orderId, updatedRequest),
    });
  } catch (error) {
    log("warn", "returns", "return shipment failed", {
      error: error.message,
      code: error.code || "",
    });
    return res.status(error.statusCode || 500).json({
      error: error.statusCode ? error.message : "Gagal menyimpan data pengiriman retur.",
      code: error.code || "RETURN_SHIPMENT_FAILED",
    });
  }
});

export default router;
