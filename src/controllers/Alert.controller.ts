import { Response } from "express";
import { Alert } from "../models/Alert.model";
import { AuthRequest } from "../middleware/auth.middleware";

// ─────────────────────────────────────────
// GUARD CONTROLLERS
// ─────────────────────────────────────────

// ✅ Guard sends an alert to admin
export const sendAlert = async (req: AuthRequest, res: Response) => {
  try {
    const { message, type, latitude, longitude, jobId } = req.body;

    if (!message) {
      return res.status(400).json({ message: "Alert message is required" });
    }

    const alert = await Alert.create({
      sentBy: req.user.id,
      message,
      type: type || "other",
      location:
        latitude != null && longitude != null
          ? { latitude: parseFloat(latitude), longitude: parseFloat(longitude) }
          : undefined,
      jobId: jobId || undefined,
    });

    await alert.populate("sentBy", "firstName lastName phone");

    res.status(201).json({
      message: "Alert sent to admin successfully",
      alert,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Guard sees their own sent alerts
export const getMyAlerts = async (req: AuthRequest, res: Response) => {
  try {
    const alerts = await Alert.find({ sentBy: req.user.id })
      .sort({ createdAt: -1 });

    res.json({ message: "Your alerts fetched", alerts });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// ─────────────────────────────────────────
// ADMIN CONTROLLERS
// ─────────────────────────────────────────

// ✅ Admin views all alerts
export const getAllAlerts = async (req: AuthRequest, res: Response) => {
  try {
    const alerts = await Alert.find()
      .populate("sentBy", "firstName lastName phone")
      .populate("jobId", "title location")
      .sort({ createdAt: -1 });

    res.json({ message: "All alerts fetched", total: alerts.length, alerts });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Admin views unread alerts only
export const getUnreadAlerts = async (req: AuthRequest, res: Response) => {
  try {
    const alerts = await Alert.find({ isRead: false })
      .populate("sentBy", "firstName lastName phone")
      .populate("jobId", "title location")
      .sort({ createdAt: -1 });

    res.json({
      message: "Unread alerts fetched",
      total: alerts.length,
      alerts,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Admin marks an alert as read
export const markAlertRead = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const alert = await Alert.findById(id);
    if (!alert) return res.status(404).json({ message: "Alert not found" });

    alert.isRead = true;
    await alert.save();

    res.json({ message: "Alert marked as read", alert });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Admin deletes an alert
export const deleteAlert = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const alert = await Alert.findByIdAndDelete(id);
    if (!alert) return res.status(404).json({ message: "Alert not found" });

    res.json({ message: "Alert deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};