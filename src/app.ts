import express from "express";
import path from "path";
import authRoutes from "./routes/auth.routes";
import adminRoutes from "./routes/admin.routes";
import jobRoutes from "./routes/Job.routes";
import guardRoutes from "./routes/Guard.routes";
import cors from "cors";

const app = express();
app.use(express.json());
app.use(cors()); 
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/guard", guardRoutes);

export default app;