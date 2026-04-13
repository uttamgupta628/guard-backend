import express from "express";
import {
  sendAlert,
  getMyAlerts,
  getAllAlerts,
  getUnreadAlerts,
  markAlertRead,
  deleteAlert,
} from "../controllers/Alert.controller";
import {
  reportIncident,
  getMyIncidents,
  getAllIncidents,
  getIncidentById,
  updateIncidentStatus,
  getIncidentsByStatus,
} from "../controllers/Incident.controller";
import { authMiddleware } from "../middleware/auth.middleware";
import { adminMiddleware } from "../middleware/admin.middleware";
import { upload } from "../middleware/Upload.middleware";

const router = express.Router();

// ─────────────────────────────────────────
// ALERT ROUTES
// ─────────────────────────────────────────

// Guard: send alert
router.post("/alerts/send", authMiddleware, sendAlert);

// Guard: view own alerts
router.get("/alerts/my", authMiddleware, getMyAlerts);

// Admin: view all alerts
router.get("/alerts/all", authMiddleware, adminMiddleware, getAllAlerts);

// Admin: view unread alerts only
router.get("/alerts/unread", authMiddleware, adminMiddleware, getUnreadAlerts);

// Admin: mark alert as read
router.patch("/alerts/:id/read", authMiddleware, adminMiddleware, markAlertRead);

// Admin: delete alert
router.delete("/alerts/:id", authMiddleware, adminMiddleware, deleteAlert);

// ─────────────────────────────────────────
// INCIDENT ROUTES
// ─────────────────────────────────────────

// Guard: report incident with image
router.post(
  "/incidents/report",
  authMiddleware,
  upload.single("image"),
  reportIncident
);

// Guard: view own incidents
router.get("/incidents/my", authMiddleware, getMyIncidents);

// Admin: view all incidents
router.get("/incidents/all", authMiddleware, adminMiddleware, getAllIncidents);

// Admin: filter by status (open / reviewed / resolved)
router.get("/incidents/status/:status", authMiddleware, adminMiddleware, getIncidentsByStatus);

// Admin: view single incident detail
router.get("/incidents/:id", authMiddleware, adminMiddleware, getIncidentById);

// Admin: update incident status + add note
router.patch("/incidents/:id/status", authMiddleware, adminMiddleware, updateIncidentStatus);

export default router;