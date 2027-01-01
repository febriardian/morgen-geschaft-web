import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import multer from "multer";
import { optionalCustomerUser } from "../middleware/auth.js";
import { deleteUploadedImage, uploadImageWithFallback } from "../services/imageCdn.js";
import { saveNotification } from "../services/notifications.js";
import { normalizePhone, returnRequestId } from "../services/returnRequests.js";
import { sniffImageType } from "../utils/imageType.js";
import { sanitizeText } from "../utils/index.js";
import { verifyOpaqueToken } from "../utils/customerSecurity.js";

export const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(process.cwd(), "storage", "uploads");

export const MIME_TO_EXT = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

export const ORDER_ID_PATTERN = /^MG-[A-Za-z0-9-]{8,64}$/;

export const MAX_EVIDENCE_FILES = 3;

export const MAX_TOTAL_EVIDENCE_FILES = 9;

if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

export const evidenceUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, callback) => callback(null, UPLOAD_DIR),
    filename: (_req, file, callback) => {
      const extension = MIME_TO_EXT[file.mimetype] || ".bin";
      callback(
        null,
        `${Date.now()}_return_${createHash("sha256")
          .update(`${file.originalname}-${Math.random()}`)
          .digest("hex")
          .slice(0, 16)}${extension}`
      );
    },
  }),
  limits: {
    fileSize: 2 * 1024 * 1024,
    files: MAX_EVIDENCE_FILES,
    fields: 20,
  },
  fileFilter: (_req, file, callback) => {
    if (MIME_TO_EXT[file.mimetype]) callback(null, true);
    else callback(new Error("Format harus JPG, PNG, atau WebP."));
  },
});

export function routeError(message, statusCode = 400, code = "INVALID_REQUEST") {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.code = code;
  return error;
}

export function cleanText(value, { label, min = 0, max = 1000 }) {
  const raw = typeof value === "string" ? value.trim() : "";
  if (raw.length < min) throw routeError(`${label} minimal ${min} karakter.`);
  if (raw.length > max) throw routeError(`${label} maksimal ${max} karakter.`);
  return sanitizeText(raw, max);
}

export function safeOrderId(value) {
  const orderId = String(value || "").trim();
  if (!ORDER_ID_PATTERN.test(orderId)) {
    throw routeError("ID pesanan tidak valid.");
  }
  return orderId;
}

export function riskProfileId(phone) {
  return createHash("sha256").update(normalizePhone(phone)).digest("hex");
}

export async function cleanupLocalFiles(files) {
  await Promise.all((files || []).map((file) => fs.promises.unlink(file.path).catch(() => {})));
}

export async function cleanupUncommittedEvidence(evidence, files) {
  await Promise.all(
    (evidence || [])
      .filter((item) => item?.storage === "cloudinary" && item?.publicId)
      .map((item) => deleteUploadedImage(item.publicId))
  );
  await cleanupLocalFiles(files);
}

export async function verifyEvidenceFiles(files) {
  for (const file of files || []) {
    const handle = await fs.promises.open(file.path, "r");
    try {
      const buffer = Buffer.alloc(12);
      await handle.read(buffer, 0, 12, 0);
      if (!sniffImageType(buffer)) {
        throw routeError(
          "Salah satu bukti bukan gambar JPG, PNG, atau WebP yang valid.",
          400,
          "INVALID_EVIDENCE"
        );
      }
    } finally {
      await handle.close();
    }
  }
}

export async function storeEvidence(files, source) {
  const createdAt = new Date().toISOString();
  return Promise.all(
    (files || []).map(async (file) => {
      const stored = await uploadImageWithFallback(file, {
        folder: "returns",
        tags: ["morgen-geschaft", "return-evidence"],
      });
      return {
        url: stored.url,
        storage: stored.storage,
        publicId: stored.publicId || "",
        createdAt,
        source,
      };
    })
  );
}

export function statusPublicNote(status, customMessage = "") {
  if (customMessage) return customMessage;
  const notes = {
    submitted: "Pengajuan diterima dan menunggu pemeriksaan.",
    reviewing: "Pengajuan sedang diperiksa oleh tim Morgen Geschäft.",
    waiting_customer: "Tim membutuhkan informasi atau bukti tambahan.",
    approved: "Pengajuan telah disetujui.",
    return_in_transit: "Barang retur sedang dikirim kembali.",
    return_received: "Barang retur telah diterima oleh tim.",
    rejected: "Pengajuan tidak dapat disetujui.",
    completed: "Pengajuan telah diselesaikan.",
  };
  return notes[status] || "Status pengajuan diperbarui.";
}

export function notificationForStatus(request, status) {
  const id = request.id || returnRequestId(request.orderId);
  const statusCopy = {
    submitted: {
      title: `Komplain ${id} diterima`,
      body: "Pengajuan akan diperiksa oleh tim Morgen Geschäft.",
      titleEn: `Claim ${id} received`,
      bodyEn: "Your request will be reviewed by the Morgen Geschäft team.",
    },
    reviewing: {
      title: `Komplain ${id} sedang ditinjau`,
      body: "Tim sedang memeriksa detail dan bukti yang dikirim.",
      titleEn: `Claim ${id} is under review`,
      bodyEn: "The team is checking the submitted details and evidence.",
    },
    waiting_customer: {
      title: `Komplain ${id} memerlukan jawaban`,
      body: "Buka Lacak Pesanan untuk melihat permintaan informasi tambahan.",
      titleEn: `Claim ${id} needs your response`,
      bodyEn: "Open Track Order to view the request for more information.",
    },
    approved: {
      title: `Komplain ${id} disetujui`,
      body: "Buka Lacak Pesanan untuk melihat keputusan dan instruksi berikutnya.",
      titleEn: `Claim ${id} approved`,
      bodyEn: "Open Track Order to view the decision and next instructions.",
    },
    return_in_transit: {
      title: `Retur ${id} sedang dikirim`,
      body: "Data pengiriman retur sudah diterima.",
      titleEn: `Return ${id} is in transit`,
      bodyEn: "Your return-shipment details have been received.",
    },
    return_received: {
      title: `Retur ${id} sudah diterima`,
      body: "Tim akan menyelesaikan penggantian atau refund sesuai keputusan.",
      titleEn: `Return ${id} received`,
      bodyEn: "The team will complete the approved replacement or refund.",
    },
    rejected: {
      title: `Keputusan komplain ${id}`,
      body: "Buka Lacak Pesanan untuk melihat alasan keputusan.",
      titleEn: `Decision for claim ${id}`,
      bodyEn: "Open Track Order to view the decision reason.",
    },
    completed: {
      title: `Komplain ${id} selesai`,
      body: "Penggantian atau refund telah dicatat sebagai selesai.",
      titleEn: `Claim ${id} completed`,
      bodyEn: "The replacement or refund has been recorded as completed.",
    },
  };
  return statusCopy[status] || statusCopy.submitted;
}

export function notifyReturnStatus(request, status) {
  const copy = notificationForStatus(request, status);
  return saveNotification(copy.title, copy.body, "/id#lacak", "pesanan", request.orderId, {
    titleEn: copy.titleEn,
    bodyEn: copy.bodyEn,
    urlEn: "/en#track-order",
  });
}

export function adminReturnRecord(document) {
  const data = document.data();
  return {
    id: data.id || returnRequestId(data.orderId),
    documentId: document.id,
    ...data,
  };
}

export async function getOwnedOrder(req, db, orderId, phone) {
  const orderSnapshot = await db.collection("orders").doc(orderId).get();
  if (!orderSnapshot.exists) {
    throw routeError("Pesanan tidak ditemukan.", 404, "ORDER_NOT_FOUND");
  }
  const order = orderSnapshot.data();
  const firebaseUser = await optionalCustomerUser(req);
  const accessToken = String(
    req.headers["x-customer-access-token"] || req.body?.customerAccessToken || ""
  );
  const legacyEmailOwner =
    !order.customerAccessTokenHash &&
    firebaseUser?.email &&
    String(order.customerEmail || "")
      .trim()
      .toLowerCase() === String(firebaseUser.email).trim().toLowerCase();
  const authorized =
    (firebaseUser?.uid && order.customerUid === firebaseUser.uid) ||
    (order.customerAccessTokenHash &&
      verifyOpaqueToken(accessToken, order.customerAccessTokenHash)) ||
    legacyEmailOwner;
  if (!authorized) {
    throw routeError(
      "Pesanan tidak ditemukan. Periksa ID dan nomor WhatsApp.",
      404,
      "ORDER_NOT_FOUND"
    );
  }
  return {
    ref: orderSnapshot.ref,
    order,
  };
}
