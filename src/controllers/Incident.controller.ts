import { Response } from "express";
import { Incident } from "../models/Incident.model";
import { AuthRequest } from "../middleware/auth.middleware";
import { uploadToCloudinary } from "../middleware/Cloudinary.upload";

// ─────────────────────────────────────────
// GUARD (USER) CONTROLLERS
// ─────────────────────────────────────────

// ✅ Guard reports an incident with image + description
export const reportIncident = async (req: AuthRequest, res: Response) => {
  try {
    const { description, latitude, longitude, jobId } = req.body;

    if (!description) {
      return res.status(400).json({ message: "Description is required" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "Incident image is required" });
    }

    // Upload image buffer directly to Cloudinary
    const imageUrl = await uploadToCloudinary(
      req.file.buffer,
      "security-incidents"
    );

    const incident = await Incident.create({
      reportedBy: req.user.id,
      jobId: jobId || undefined,
      description,
      imageUrl, // Cloudinary hosted URL
      location:
        latitude != null && longitude != null
          ? {
              latitude: parseFloat(latitude),
              longitude: parseFloat(longitude),
            }
          : undefined,
    });

    await incident.populate("reportedBy", "firstName lastName phone");

    res.status(201).json({
      message: "Incident reported successfully",
      incident,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Guard sees their own incident reports
export const getMyIncidents = async (req: AuthRequest, res: Response) => {
  try {
    const incidents = await Incident.find({ reportedBy: req.user.id })
      .populate("jobId", "title location")
      .sort({ createdAt: -1 });

    res.json({ message: "Your incidents fetched", incidents });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// ─────────────────────────────────────────
// ADMIN CONTROLLERS
// ─────────────────────────────────────────

// ✅ Admin views all incident reports
export const getAllIncidents = async (req: AuthRequest, res: Response) => {
  try {
    const incidents = await Incident.find()
      .populate("reportedBy", "firstName lastName phone")
      .populate("jobId", "title location")
      .sort({ createdAt: -1 });

    res.json({
      message: "All incidents fetched",
      total: incidents.length,
      incidents,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Admin views a single incident in detail
export const getIncidentById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const incident = await Incident.findById(id)
      .populate("reportedBy", "firstName lastName phone")
      .populate("jobId", "title location shiftStart shiftEnd");

    if (!incident) {
      return res.status(404).json({ message: "Incident not found" });
    }

    res.json({ message: "Incident fetched", incident });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Admin updates incident status and can add a note
export const updateIncidentStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status, adminNote } = req.body;

    const validStatuses = ["open", "reviewed", "resolved"];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        message: `Invalid status. Must be one of: ${validStatuses.join(", ")}`,
      });
    }

    const incident = await Incident.findById(id);
    if (!incident) return res.status(404).json({ message: "Incident not found" });

    if (status) incident.status = status;
    if (adminNote !== undefined) incident.adminNote = adminNote;

    await incident.save();

    res.json({ message: "Incident updated successfully", incident });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Admin filters incidents by status
export const getIncidentsByStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { status } = req.params;

    const incidents = await Incident.find({ status })
      .populate("reportedBy", "firstName lastName phone")
      .populate("jobId", "title location")
      .sort({ createdAt: -1 });

    res.json({
      message: `Incidents with status '${status}' fetched`,
      total: incidents.length,
      incidents,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};