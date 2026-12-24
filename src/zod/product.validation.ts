import { z } from "zod";

export const productFormSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(140),
  categoryId: z.string().min(1, "Please select a category"),
  shortDescription: z.string().trim().max(260).optional(),
  description: z.string().trim().min(10, "Description must be at least 10 characters"),
  price: z.coerce.number().positive("Price must be greater than 0"),
  compareAtPrice: z.union([z.coerce.number().positive(), z.literal(""), z.null()]).optional(),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative"),
  sku: z.string().trim().max(60).optional(),
  images: z.array(z.string().url("Invalid image URL")).min(1, "Add at least one product image"),
  featured: z.boolean().optional(),
  isActive: z.boolean().optional(),
});
