import mongoose, { Document, Schema } from "mongoose";

export interface IJob extends Document {
  title: string;
  description?: string;
  assignedTo: mongoose.Types.ObjectId;
  assignedBy: mongoose.Types.ObjectId;
  location: {
    name: string;
    latitude: number;
    longitude: number;
  };
  shiftStart: Date;
  shiftEnd: Date;
  status: "pending" | "checked-in" | "checked-out" | "missed";
  checkInTime?: Date;
  checkOutTime?: Date;
  checkInLocation?: {
    latitude: number;
    longitude: number;
  };
}

const jobSchema = new Schema<IJob>(
  {
    title: { type: String, required: true },
    description: { type: String },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    location: {
      name: { type: String, required: true },
      latitude: { type: Number, required: true },
      longitude: { type: Number, required: true },
    },
    shiftStart: { type: Date, required: true },
    shiftEnd: { type: Date, required: true },
    status: {
      type: String,
      enum: ["pending", "checked-in", "checked-out", "missed"],
      default: "pending",
    },
    checkInTime: { type: Date },
    checkOutTime: { type: Date },
    checkInLocation: {
      latitude: { type: Number },
      longitude: { type: Number },
    },
  },
  { timestamps: true }
);

export const Job = mongoose.model<IJob>("Job", jobSchema);