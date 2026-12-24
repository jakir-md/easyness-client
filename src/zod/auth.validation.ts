import { z } from "zod";

export const loginValidationSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const registerValidationSchema = z
  .object({
    name: z.string().trim().min(2, "Full name must be at least 2 characters"),
    email: z.string().trim().email("Please enter a valid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    phone: z.string().trim().optional(),
    role: z.enum(["CUSTOMER", "SELLER"]),
    shopName: z.string().trim().optional(),
    shopBio: z.string().trim().max(400).optional(),
  })
  .refine(
    (data) =>
      data.role !== "SELLER" ||
      (data.shopName && data.shopName.trim().length >= 2),
    {
      message: "Shop name must be at least 2 characters",
      path: ["shopName"],
    },
  );
