import { Router } from "express";
import { getAdminAuth, getAdminDb } from "../config/firebaseAdmin.js";
import { createRateLimiter } from "../middleware/rateLimiter.js";
import { getSmtpConfig, sendAdminInvitationEmail } from "../services/email.js";
import { AdminAccessError, inviteAdminAccess, listAdminAccess, verifyAccessManager } from "../services/adminAccess.js";
import { log } from "../services/logger.js";

const inviteLimit = createRateLimiter({ name: "admin-access-invite", windowMs: 60 * 60 * 1000, max: 10, message: "Batas undangan tercapai. Coba lagi nanti." });
const listLimit = createRateLimiter({ name: "admin-access-list", windowMs: 60000, max: 30 });

export function adminLoginUrl(env = process.env) {
  const origin = new URL(env.PUBLIC_SITE_URL || "https://morgengeschaft.com");
  if (origin.username || origin.password || (origin.protocol !== "https:" && !(origin.protocol === "http:" && ["localhost", "127.0.0.1"].includes(origin.hostname)))) {
    throw new Error("Invalid admin site origin");
  }
  return new URL("/id/admin", origin.origin).href;
}

export function createAdminAccessRouter({ authProvider = getAdminAuth, dbProvider = getAdminDb, sendInvite = sendAdminInvitationEmail, mailReady = () => getSmtpConfig().configured, loginUrl = () => adminLoginUrl(), inviteThrottle = inviteLimit, listThrottle = listLimit } = {}) {
  const router = Router();
  router.use("/api/admin/access", (_req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    return next();
  }, listThrottle, async (req, res, next) => {
    try {
      req.accessManager = await verifyAccessManager(authProvider(), req.headers.authorization);
      return next();
    } catch (error) {
      return res.status(403).json({ error: error instanceof AdminAccessError ? error.message : "Sesi admin tidak valid. Silakan masuk kembali." });
    }
  });
  router.get("/api/admin/access", async (req, res) => {
    try {
      const admins = await listAdminAccess({ auth: authProvider(), db: dbProvider(), actor: req.accessManager });
      return res.json({ admins });
    } catch {
      return res.status(503).json({ error: "Daftar admin belum dapat dimuat." });
    }
  });
  router.post("/api/admin/access", inviteThrottle, async (req, res) => {
    try {
      const admin = await inviteAdminAccess({ auth: authProvider(), db: dbProvider(), actor: req.accessManager, email: req.body?.email, sendInvite, mailReady, loginUrl: loginUrl() });
      log("info", "admin-access", "Admin access granted", { actorUid: req.accessManager.uid, targetUid: admin.uid });
      return res.status(201).json({ admin, message: "Undangan terkirim." });
    } catch (error) {
      if (error instanceof AdminAccessError) return res.status(error.status).json({ error: error.message });
      log("error", "admin-access", "Admin invitation failed", { actorUid: req.accessManager.uid, code: typeof error.code === "string" ? error.code : "INVITATION_FAILED" });
      return res.status(503).json({ error: "Undangan belum selesai. Coba lagi." });
    }
  });
  return router;
}

export default createAdminAccessRouter();
