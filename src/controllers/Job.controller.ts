import { Request, Response } from "express";
import { Job } from "../models/Job.model";
import { AuthRequest } from "../middleware/auth.middleware";

const CHECKIN_RADIUS_METERS = 50;

function getDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000; 
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ─────────────────────────────────────────
// ADMIN CONTROLLERS
// ─────────────────────────────────────────

// ✅ Assign a job to a guard
export const assignJob = async (req: AuthRequest, res: Response) => {
  try {
    const {
      title,
      description,
      assignedTo,
      locationName,
      latitude,
      longitude,
      shiftStart,
      shiftEnd,
    } = req.body;

    if (
      !title ||
      !assignedTo ||
      !locationName ||
      latitude == null ||
      longitude == null ||
      !shiftStart ||
      !shiftEnd
    ) {
      return res.status(400).json({ message: "All required fields must be provided" });
    }

    const start = new Date(shiftStart);
    const end = new Date(shiftEnd);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({ message: "Invalid shift times" });
    }

    if (end <= start) {
      return res.status(400).json({ message: "shiftEnd must be after shiftStart" });
    }

    const job = await Job.create({
      title,
      description,
      assignedTo,
      assignedBy: req.user.id,
      location: {
        name: locationName,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
      },
      shiftStart: start,
      shiftEnd: end,
    });

    res.status(201).json({ message: "Job assigned successfully", job });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Get all jobs (admin sees all)
export const getAllJobs = async (req: AuthRequest, res: Response) => {
  try {
    const jobs = await Job.find()
      .populate("assignedTo", "firstName lastName phone")
      .populate("assignedBy", "firstName lastName")
      .sort({ createdAt: -1 });

    res.json({ message: "All jobs fetched", jobs });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Update a job (admin only)
export const updateJob = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const job = await Job.findById(id);

    if (!job) return res.status(404).json({ message: "Job not found" });

    if (job.status !== "pending") {
      return res.status(400).json({
        message: "Cannot edit a job that has already been checked into",
      });
    }

    const {
      title,
      description,
      assignedTo,
      locationName,
      latitude,
      longitude,
      shiftStart,
      shiftEnd,
    } = req.body;

    if (title) job.title = title;
    if (description !== undefined) job.description = description;
    if (assignedTo) job.assignedTo = assignedTo;
    if (locationName) job.location.name = locationName;
    if (latitude != null) job.location.latitude = parseFloat(latitude);
    if (longitude != null) job.location.longitude = parseFloat(longitude);
    if (shiftStart) job.shiftStart = new Date(shiftStart);
    if (shiftEnd) job.shiftEnd = new Date(shiftEnd);

    await job.save();
    res.json({ message: "Job updated successfully", job });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Delete a job (admin only)
export const deleteJob = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const job = await Job.findByIdAndDelete(id);
    if (!job) return res.status(404).json({ message: "Job not found" });
    res.json({ message: "Job deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// ─────────────────────────────────────────
// GUARD (USER) CONTROLLERS
// ─────────────────────────────────────────

// ✅ Get jobs assigned to the logged-in guard
export const getMyJobs = async (req: AuthRequest, res: Response) => {
  try {
    const jobs = await Job.find({ assignedTo: req.user.id })
      .populate("assignedBy", "firstName lastName")
      .sort({ shiftStart: 1 });

    res.json({ message: "Your jobs fetched", jobs });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Check in — only if within 50m of the job location
export const checkIn = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { latitude, longitude } = req.body;

    if (latitude == null || longitude == null) {
      return res
        .status(400)
        .json({ message: "Your current latitude and longitude are required" });
    }

    const job = await Job.findById(id);
    if (!job) return res.status(404).json({ message: "Job not found" });

    if (String(job.assignedTo) !== String(req.user.id)) {
      return res.status(403).json({ message: "This job is not assigned to you" });
    }

    if (job.status !== "pending") {
      return res
        .status(400)
        .json({ message: `Cannot check in — job status is already '${job.status}'` });
    }

    const now = new Date();
    if (now > job.shiftEnd) {
      job.status = "missed";
      await job.save();
      return res.status(400).json({ message: "Shift has already ended. Marked as missed." });
    }

    // Distance check
    const distance = getDistanceMeters(
      job.location.latitude,
      job.location.longitude,
      parseFloat(latitude),
      parseFloat(longitude)
    );

    if (distance > CHECKIN_RADIUS_METERS) {
      return res.status(400).json({
        message: `You are too far from the job location. You must be within ${CHECKIN_RADIUS_METERS}m to check in. Current distance: ${Math.round(distance)}m`,
        distance: Math.round(distance),
        required: CHECKIN_RADIUS_METERS,
      });
    }

    job.status = "checked-in";
    job.checkInTime = now;
    job.checkInLocation = {
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
    };
    await job.save();

    res.json({
      message: "Checked in successfully",
      checkInTime: job.checkInTime,
      job,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Check out — only after shift end time has passed
export const checkOut = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const job = await Job.findById(id);
    if (!job) return res.status(404).json({ message: "Job not found" });

    if (String(job.assignedTo) !== String(req.user.id)) {
      return res.status(403).json({ message: "This job is not assigned to you" });
    }

    if (job.status !== "checked-in") {
      return res.status(400).json({
        message: `Cannot check out — job status is '${job.status}'. You must be checked in first.`,
      });
    }

    const now = new Date();
    if (now < job.shiftEnd) {
      const remaining = Math.ceil((job.shiftEnd.getTime() - now.getTime()) / 60000);
      return res.status(400).json({
        message: `Shift is not over yet. ${remaining} minute(s) remaining before you can check out.`,
        shiftEndsAt: job.shiftEnd,
        minutesRemaining: remaining,
      });
    }

    job.status = "checked-out";
    job.checkOutTime = now;
    await job.save();

    const duration =
      job.checkInTime
        ? Math.round((now.getTime() - job.checkInTime.getTime()) / 60000)
        : null;

    res.json({
      message: "Checked out successfully",
      checkOutTime: job.checkOutTime,
      durationMinutes: duration,
      job,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};