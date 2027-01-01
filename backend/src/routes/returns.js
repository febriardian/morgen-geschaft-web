import { Router } from "express";
import { getFeatureFlags } from "../services/featureFlags.js";
import customerReturns from "./customerReturns.js";
import adminReturns from "./adminReturns.js";

const router = Router();

router.use("/api/returns", async (_req, res, next) => {
  try {
    if (!(await getFeatureFlags()).returns) {
      return res.status(503).json({ error: "Pengajuan retur sedang dinonaktifkan sementara." });
    }
    return next();
  } catch {
    return res.status(503).json({ error: "Konfigurasi fitur belum tersedia." });
  }
});

router.use(customerReturns);
router.use(adminReturns);

export default router;
