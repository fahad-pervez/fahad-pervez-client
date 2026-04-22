import z from "zod";

// Updated schema with country pricing OPTIONAL
const productSchema = z.object({
  productName: z.string().min(1, "Product name is required"),
  productCategory: z.string().min(1, "Product category is required"),
  productSKU: z.string().min(1, "Product SKU is required"),
  companyName: z.string().optional(),
  gender: z.string().optional(),
  availableSize: z.string().optional(),
  productDescription: z.string().min(1, "Product description is required"),
  stock: z.number().min(0, "Stock must be 0 or greater").or(z.string().transform(Number)),
  weight: z.number().min(0, "Weight is required").or(z.string().transform(Number)),
  // MAKE THIS OPTIONAL since it's handled separately
  countryPricing: z.array(z.object({
    country: z.string(),
    currency: z.string(),
    pricePerUnit: z.number(),
    specialPrice: z.number().optional(),
  })).optional(), // <-- Changed from .min(1, ...) to .optional()
  specialPriceStartingDate: z.string().optional(),
  specialPriceEndingDate: z.string().optional(),
  length: z.number().optional().or(z.string().transform(Number)),
  width: z.number().optional().or(z.string().transform(Number)),
  height: z.number().optional().or(z.string().transform(Number)),
});


export const productUpdateSchema = productSchema.partial();
