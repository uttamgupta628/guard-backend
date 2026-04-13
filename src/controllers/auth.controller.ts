import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { User } from "../models/user.model";
import { generateToken } from "../utils/jwt";

export const signup = async (req: Request, res: Response) => {
  try {
    const { firstName, lastName, phone, aadhar, password, confirmPassword } = req.body;

    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match" });
    }

    const existing = await User.findOne({ $or: [{ phone }, { aadhar }] });
    if (existing) {
      return res.status(400).json({ message: "Phone or Aadhar already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      firstName,
      lastName,
      password: hashedPassword,
      phone,
      aadhar,
    });

    const token = generateToken({ id: user._id.toString(), role: user.role });
    res.status(201).json({ message: "User registered successfully", token });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const adminSignup = async (req: Request, res: Response) => {
  try {
    const { firstName, lastName, phone, aadhar, password, confirmPassword, adminSecret } = req.body;

    // ✅ Check admin secret from .env
    if (adminSecret !== process.env.ADMIN_SECRET) {
      return res.status(403).json({ message: "Invalid admin secret key" });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match" });
    }

    // ✅ Fixed: User.findOne (capital U)
    const existing = await User.findOne({ $or: [{ phone }, { aadhar }] });
    if (existing) {
      return res.status(400).json({ message: "Phone or Aadhar already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // ✅ No conflict: variable is 'newUser', model is 'User'
    const newUser = await User.create({
      firstName,
      lastName,
      password: hashedPassword,
      phone,
      aadhar,
      role: "admin",
    });

    const token = generateToken({ id: newUser._id.toString(), role: newUser.role });
    res.status(201).json({ message: "Admin registered successfully", token });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({ message: "Phone and password are required" });
    }

    const user = await User.findOne({ phone });
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    const token = generateToken({ id: user._id.toString(), role: user.role });
    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const changePassword = async (req: Request, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = (req as any).user.id; // from JWT middleware

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Current password is incorrect" });

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json({ message: "Password changed successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};