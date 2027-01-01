import { Router } from "express";
import { getAdminDb } from "../config/firebaseAdmin.js";
import { verifyAdmin } from "../middleware/auth.js";
import { log } from "../services/logger.js";
import { isReturnResolution, resolveReturnStatusTransition } from "../services/returnRequests.js";
import {
  routeError,
  cleanText,
  safeOrderId,
  riskProfileId,
  statusPublicNote,
  notifyReturnStatus,
  adminReturnRecord,
} from "./returnRouteHelpers.js";

const router = Router();

router.get("/api/admin/returns", verifyAdmin, async (req, res) => {
  try {
    const db = getAdminDb();
    const snapshot = await db.collection("returnRequests").limit(250).get();
    let requests = snapshot.docs
      .map(adminReturnRecord)
      .sort(
        (left, right) =>
          new Date(right.createdAt || 0).getTime() - new Date(left.createdAt || 0).getTime()
      );

    const status = String(req.query.status || "").trim();
    if (status && status !== "all") {
      requests = requests.filter((request) => request.status === status);
    }
    return res.status(200).json({ requests });
  } catch (error) {
    log("error", "returns", "admin list returns failed", {
      error: error.message,
    });
    return res.status(500).json({ error: "Gagal memuat daftar komplain." });
  }
});

router.patch("/api/admin/returns/:orderId", verifyAdmin, async (req, res) => {
  try {
    const orderId = safeOrderId(req.params.orderId);
    const action = String(req.body?.action || "");
    const db = getAdminDb();
    const requestRef = db.collection("returnRequests").doc(orderId);
    const orderRef = db.collection("orders").doc(orderId);
    const now = new Date().toISOString();
    let updatedRequest;
    let notifyStatus = "";

    await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(requestRef);
      if (!snapshot.exists) {
        throw routeError("Pengajuan tidak ditemukan.", 404, "RETURN_NOT_FOUND");
      }
      const request = snapshot.data();

      if (action === "save_note") {
        const note = cleanText(req.body?.internalNote, {
          label: "Catatan internal",
          min: 3,
          max: 1000,
        });
        updatedRequest = {
          ...request,
          internalNotes: [
            ...(request.internalNotes || []),
            {
              note,
              at: now,
              admin: req.adminEmail || req.adminUid || "admin",
            },
          ].slice(-30),
          updatedAt: now,
        };
        transaction.update(requestRef, updatedRequest);
        return;
      }

      if (action === "set_risk") {
        if (typeof req.body?.riskFlag !== "boolean") {
          throw routeError("Nilai tanda risiko tidak valid.");
        }
        const reason = cleanText(req.body?.riskReason || "", {
          label: "Alasan risiko",
          min: req.body.riskFlag ? 5 : 0,
          max: 500,
        });
        updatedRequest = {
          ...request,
          customerRiskFlag: req.body.riskFlag,
          customerRiskReason: reason,
          customerRiskUpdatedAt: now,
          updatedAt: now,
        };
        const profileRef = db
          .collection("customerRiskProfiles")
          .doc(riskProfileId(request.customerPhoneNormalized));
        transaction.update(requestRef, updatedRequest);
        transaction.set(
          profileRef,
          {
            riskFlag: req.body.riskFlag,
            reason,
            phoneLast4: String(request.customerPhoneNormalized || "").slice(-4),
            updatedAt: now,
            updatedBy: req.adminEmail || req.adminUid || "admin",
          },
          { merge: true }
        );
        return;
      }

      const nextStatus = resolveReturnStatusTransition(request.status, action);
      if (!nextStatus) {
        throw routeError(
          "Tindakan tidak sesuai dengan status pengajuan saat ini.",
          409,
          "INVALID_RETURN_STATUS"
        );
      }

      let message = "";
      const updates = {};

      if (action === "request_info" || action === "reject") {
        message = cleanText(req.body?.message, {
          label: action === "reject" ? "Alasan penolakan" : "Permintaan informasi",
          min: 5,
          max: 1000,
        });
        updates.latestAdminMessage = message;
      }

      if (action === "approve") {
        const resolution = String(req.body?.resolution || "");
        if (!isReturnResolution(resolution)) {
          throw routeError("Jenis penyelesaian tidak valid.");
        }
        const returnRequired = req.body?.returnRequired === true;
        const returnInstructions = returnRequired
          ? cleanText(req.body?.returnInstructions, {
              label: "Instruksi retur",
              min: 10,
              max: 1200,
            })
          : "";
        const refundAmount = resolution === "refund" ? Number(req.body?.refundAmount || 0) : 0;
        if (
          resolution === "refund" &&
          (!Number.isFinite(refundAmount) ||
            refundAmount < 1 ||
            refundAmount > Number(request.orderAmount || 0))
        ) {
          throw routeError("Nominal refund harus lebih dari 0 dan tidak melebihi total pesanan.");
        }
        message = cleanText(req.body?.message || "", {
          label: "Pesan keputusan",
          min: 0,
          max: 1000,
        });
        Object.assign(updates, {
          resolution,
          returnRequired,
          returnInstructions,
          refundAmount,
          approvedAt: now,
          latestAdminMessage:
            message ||
            (returnRequired
              ? "Pengajuan disetujui. Ikuti instruksi retur sebelum mengirim barang."
              : "Pengajuan disetujui dan sedang diproses."),
        });
        message = updates.latestAdminMessage;
      }

      if (action === "mark_return_received") {
        updates.returnShipment = {
          ...(request.returnShipment || {}),
          receivedAt: now,
        };
        updates.returnReceivedAt = now;
      }

      if (action === "complete") {
        if (request.returnRequired === true && request.status !== "return_received") {
          throw routeError(
            "Tunggu sampai barang retur diterima sebelum menyelesaikan pengajuan.",
            409,
            "RETURN_NOT_RECEIVED"
          );
        }
        message = cleanText(req.body?.message || "", {
          label: "Catatan penyelesaian",
          min: 0,
          max: 1000,
        });
        if (request.resolution === "refund") {
          updates.refundReference = cleanText(req.body?.refundReference, {
            label: "Referensi refund",
            min: 3,
            max: 120,
          });
        } else if (request.resolution === "replacement") {
          updates.replacementTracking = cleanText(req.body?.replacementTracking, {
            label: "Resi penggantian",
            min: 3,
            max: 120,
          });
        } else {
          throw routeError("Keputusan pengajuan belum ditetapkan.");
        }
        updates.completedAt = now;
        updates.latestAdminMessage =
          message ||
          (request.resolution === "refund"
            ? "Refund telah diproses dan pengajuan dinyatakan selesai."
            : "Barang pengganti telah dikirim dan pengajuan dinyatakan selesai.");
        message = updates.latestAdminMessage;
      }

      updatedRequest = {
        ...request,
        ...updates,
        status: nextStatus,
        updatedAt: now,
        statusHistory: [
          ...(request.statusHistory || []),
          {
            status: nextStatus,
            at: now,
            actor: "admin",
            admin: req.adminEmail || req.adminUid || "admin",
            publicNote: statusPublicNote(nextStatus, message),
          },
        ],
      };
      transaction.update(requestRef, updatedRequest);
      transaction.update(orderRef, {
        returnStatus: nextStatus,
        returnResolution: updatedRequest.resolution || "",
        updatedAt: now,
      });
      notifyStatus = nextStatus;
    });

    if (notifyStatus) void notifyReturnStatus(updatedRequest, notifyStatus);
    return res.status(200).json({
      message: "Pengajuan berhasil diperbarui.",
      request: updatedRequest,
    });
  } catch (error) {
    log("warn", "returns", "admin return update failed", {
      error: error.message,
      code: error.code || "",
    });
    return res.status(error.statusCode || 500).json({
      error: error.statusCode ? error.message : "Gagal memperbarui pengajuan.",
      code: error.code || "RETURN_UPDATE_FAILED",
    });
  }
});

export default router;
