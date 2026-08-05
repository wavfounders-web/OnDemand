"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateProviderProfileSchema, upsertProviderServiceSchema } from "@/lib/validations/provider";
import { validateUploadedFile, DOCUMENT_UPLOAD_OPTIONS } from "@/lib/validations/file-upload";
import { uploadRestrictedFile, STORAGE_BUCKETS } from "@/lib/services/storage";
import { logger } from "@/lib/logger";

export interface FormActionState {
  error?: string;
  success?: boolean;
}

async function requireProvider() {
  const session = await auth();
  if (!session?.user?.providerProfileId) throw new Error("Not authenticated as a provider.");
  return { userId: session.user.id, providerId: session.user.providerProfileId };
}

export async function updateProviderBioAction(
  _prevState: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  const { providerId } = await requireProvider();
  const parsed = updateProviderProfileSchema.safeParse({ bio: formData.get("bio") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  await prisma.providerProfile.update({ where: { id: providerId }, data: { bio: parsed.data.bio } });
  revalidatePath("/provider/profile");
  return { success: true };
}

export async function upsertProviderServiceAction(
  _prevState: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  const { providerId } = await requireProvider();
  const parsed = upsertProviderServiceSchema.safeParse({
    categoryId: formData.get("categoryId"),
    price: formData.get("price"),
    description: formData.get("description"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  await prisma.providerService.upsert({
    where: { providerId_categoryId: { providerId, categoryId: parsed.data.categoryId } },
    update: { price: parsed.data.price, description: parsed.data.description },
    create: { providerId, categoryId: parsed.data.categoryId, price: parsed.data.price, description: parsed.data.description },
  });

  revalidatePath("/provider/profile");
  return { success: true };
}

export async function removeProviderServiceAction(categoryId: string): Promise<void> {
  const { providerId } = await requireProvider();
  await prisma.providerService.delete({
    where: { providerId_categoryId: { providerId, categoryId } },
  });
  revalidatePath("/provider/profile");
}

export async function submitVerificationDocumentsAction(
  _prevState: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  const { providerId, userId } = await requireProvider();

  const idDocument = formData.get("idDocument");
  const certification = formData.get("certification");

  if (!(idDocument instanceof File) || idDocument.size === 0) {
    return { error: "Upload a government-issued ID document." };
  }

  const idDocumentError = validateUploadedFile(idDocument, DOCUMENT_UPLOAD_OPTIONS);
  if (idDocumentError) return { error: idDocumentError };

  if (certification instanceof File && certification.size > 0) {
    const certificationError = validateUploadedFile(certification, DOCUMENT_UPLOAD_OPTIONS);
    if (certificationError) return { error: certificationError };
  }

  let idDocumentPath: string;
  let certificationPath: string | undefined;
  try {
    idDocumentPath = await uploadRestrictedFile(
      STORAGE_BUCKETS.providerDocuments,
      `${userId}/id-${Date.now()}-${idDocument.name}`,
      idDocument
    );

    if (certification instanceof File && certification.size > 0) {
      certificationPath = await uploadRestrictedFile(
        STORAGE_BUCKETS.providerDocuments,
        `${userId}/cert-${Date.now()}-${certification.name}`,
        certification
      );
    }
  } catch (error: unknown) {
    logger.error("Verification document upload failed", error);
    return { error: "Could not upload your documents. Please try again." };
  }

  await prisma.providerProfile.update({
    where: { id: providerId },
    data: {
      idDocumentUrl: idDocumentPath,
      certificationUrl: certificationPath,
      verificationStatus: "PENDING",
      verificationNotes: null,
    },
  });

  revalidatePath("/provider/profile");
  revalidatePath("/provider/dashboard");
  return { success: true };
}
