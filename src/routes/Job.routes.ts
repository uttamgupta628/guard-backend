import express from "express";
import {
  assignJob,
  getAllJobs,
  updateJob,
  deleteJob,
  getMyJobs,
  checkIn,
  checkOut,
} from "../controllers/Job.controller";
import { authMiddleware } from "../middleware/auth.middleware";
import { adminMiddleware } from "../middleware/admin.middleware";

const router = express.Router();

router.post(
  "/admin/assign",
  authMiddleware,
  adminMiddleware,
  assignJob
);

router.get(
  "/admin/all",
  authMiddleware,
  adminMiddleware,
  getAllJobs
);
router.put(
  "/admin/:id",
  authMiddleware,
  adminMiddleware,
  updateJob
);

router.delete(
  "/admin/:id",
  authMiddleware,
  adminMiddleware,
  deleteJob
);

router.get("/my", authMiddleware, getMyJobs);

router.post("/:id/checkin", authMiddleware, checkIn);

router.post("/:id/checkout", authMiddleware, checkOut);

export default router;