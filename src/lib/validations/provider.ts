import { z } from "zod";

export const updateProviderProfileSchema = z.object({
  bio: z.string().trim().max(1000).optional(),
  available: z.coerce.boolean().optional(),
});

export const upsertProviderServiceSchema = z.object({
  categoryId: z.string().min(1),
  price: z.coerce.number().positive("Price must be greater than 0.").max(1_000_000),
  description: z.string().trim().max(500).optional(),
});

export const submitVerificationDocumentsSchema = z.object({
  idDocumentUrl: z.string().url("Upload a valid ID document."),
  certificationUrl: z.string().url().optional().or(z.literal("")),
  portfolioUrls: z.array(z.string().url()).max(10).optional(),
});
