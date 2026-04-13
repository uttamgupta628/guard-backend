import { Request, Response } from "express";
import { User } from "../models/user.model";

// ✅ Get all users
export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const users = await User.find().select("-password");

    res.json({
      message: "All users fetched",
      users,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Delete user
export const deleteUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await User.findByIdAndDelete(id);

    res.json({
      message: "User deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};