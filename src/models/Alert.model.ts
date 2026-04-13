import mongoose, { Document, Schema } from "mongoose";

export interface IAlert extends Document {
  sentBy: mongoose.Types.ObjectId;
  message: string;
  type: "sos" | "suspicious" | "medical" | "fire" | "other";
  location?: {
    latitude: number;
    longitude: number;
  };
  jobId?: mongoose.Types.ObjectId;
  isRead: boolean;
  createdAt: Date;
}

const alertSchema = new Schema<IAlert>(
  {
    sentBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ["sos", "suspicious", "medical", "fire", "other"],
      default: "other",
    },
    location: {
      latitude: { type: Number },
      longitude: { type: Number },
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
    },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Alert = mongoose.model<IAlert>("Alert", alertSchema);