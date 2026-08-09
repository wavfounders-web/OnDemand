import { z } from "zod";

function calculateAge(dateOfBirth: Date): number {
  const today = new Date();
  let age = today.getFullYear() - dateOfBirth.getFullYear();
  const monthDiff = today.getMonth() - dateOfBirth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dateOfBirth.getDate())) {
    age -= 1;
  }
  return age;
}

export const submitVerificationDetailsSchema = z.object({
  dateOfBirth: z.coerce.date().refine((dob) => calculateAge(dob) >= 18, "You must be at least 18 years old to become a provider."),
  trn: z.string().trim().min(9, "Enter a valid 9-digit TRN.").max(20),
  bankName: z.string().trim().min(1, "Enter your bank name."),
  bankAccountNumber: z.string().trim().min(4, "Enter a valid account number."),
  bankAccountHolderName: z.string().trim().min(1, "Enter the account holder name."),
});

export const updateProviderProfileSchema = z.object({
  bio: z.string().trim().max(1000).optional(),
  available: z.coerce.boolean().optional(),
});

export const upsertProviderServiceSchema = z.object({
  categoryId: z.string().min(1),
  price: z.coerce.number().positive("Price must be greater than 0.").max(1_000_000),
  description: z.string().trim().max(500).optional(),
});

