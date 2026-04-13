import mongoose, { Document, Schema } from "mongoose";

export interface IIncident extends Document {
  reportedBy: mongoose.Types.ObjectId;
  jobId?: mongoose.Types.ObjectId;
  description: string;
  imageUrl: string;
  location?: {
    latitude: number;
    longitude: number;
  };
  status: "open" | "reviewed" | "resolved";
  adminNote?: string;
  createdAt: Date;
}

const incidentSchema = new Schema<IIncident>(
  {
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
    },
    description: { type: String, required: true },
    imageUrl: { type: String, required: true },
    location: {
      latitude: { type: Number },
      longitude: { type: Number },
    },
    status: {
      type: String,
      enum: ["open", "reviewed", "resolved"],
      default: "open",
    },
    adminNote: { type: String },
  },
  { timestamps: true }
);

export const Incident = mongoose.model<IIncident>("Incident", incidentSchema);