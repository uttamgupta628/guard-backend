import express from "express";
import { signup, adminSignup, login, changePassword } from "../controllers/auth.controller";
import { authMiddleware } from "../middleware/auth.middleware";

const router = express.Router();

router.post("/signup", signup);
router.post("/admin-signup", adminSignup);
router.post("/login", login);
router.post("/change-password",authMiddleware, changePassword);
export default router;