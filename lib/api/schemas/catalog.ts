import { z } from "zod";

export const CategorySchema = z.object({
  _id: z.string(),
  name: z.string(),
  owner: z.string().optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export type Category = z.infer<typeof CategorySchema>;

export const ProductImageSchema = z.object({
  url: z.string(),
  localPath: z.string().optional(),
  _id: z.string().optional(),
});

export type ProductImage = z.infer<typeof ProductImageSchema>;

export const ProductSchema = z.object({
  _id: z.string(),
  name: z.string(),
  description: z.string(),
  price: z.number(),
  stock: z.number(),
  category: z.string(),
  mainImage: ProductImageSchema,
  subImages: z.array(ProductImageSchema).default([]),
  owner: z.string().optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export type Product = z.infer<typeof ProductSchema>;

export function freeApiEnvelopeSchema<T extends z.ZodTypeAny>(dataSchema: T) {
  return z.object({
    statusCode: z.number(),
    data: dataSchema,
    message: z.string(),
    success: z.boolean(),
  });
}

export const PaginatedProductsDataSchema = z.object({
  products: z.array(ProductSchema),
  totalProducts: z.number(),
  limit: z.number(),
  page: z.number(),
  totalPages: z.number(),
  serialNumberStartFrom: z.number().optional(),
  hasPrevPage: z.boolean().optional(),
  hasNextPage: z.boolean().optional(),
  prevPage: z.number().nullable().optional(),
  nextPage: z.number().nullable().optional(),
});

export const PaginatedCategoriesDataSchema = z.object({
  categories: z.array(CategorySchema),
  totalCategories: z.number().optional(),
  limit: z.number().optional(),
  page: z.number().optional(),
  totalPages: z.number().optional(),
  hasNextPage: z.boolean().optional(),
  nextPage: z.number().nullable().optional(),
});

export const ProductsEnvelopeSchema = freeApiEnvelopeSchema(
  PaginatedProductsDataSchema,
);
export const ProductEnvelopeSchema = freeApiEnvelopeSchema(ProductSchema);
export const CategoriesEnvelopeSchema = freeApiEnvelopeSchema(
  z.union([PaginatedCategoriesDataSchema, z.array(CategorySchema)]),
);

export const CatalogSortSchema = z.enum([
  "relevance",
  "price-asc",
  "price-desc",
  "newest",
]);

export type CatalogSort = z.infer<typeof CatalogSortSchema>;

export const CatalogQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  category: z.string().trim().max(80).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  inStock: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
  sort: CatalogSortSchema.default("relevance"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(12),
});

export type CatalogQuery = z.infer<typeof CatalogQuerySchema>;
