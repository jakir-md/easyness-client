import { z } from "zod";

export const shippingAddressSchema = z.object({
  label: z.string().trim().min(1, "Label is required").max(40),
  recipientName: z.string().trim().min(2, "Recipient name is required"),
  phone: z.string().trim().min(7, "Valid phone number is required"),
  street: z.string().trim().min(4, "Street address is required"),
  city: z.string().trim().min(2, "City is required"),
  postalCode: z.string().trim().min(3, "Postal code is required"),
  country: z.string().trim().min(2).default("Bangladesh"),
  isDefault: z.boolean().optional(),
});
