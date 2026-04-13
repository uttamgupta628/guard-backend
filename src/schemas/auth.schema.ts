import { z } from "zod";

export const signupSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  password: z.string().min(6),
  confirmPassword: z.string().min(6),
  phone: z.string().length(10),
  aadhar: z.string().length(12),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const loginSchema = z.object({
  name: z.string(),
  password: z.string(),
});