"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  updateProviderProfileSchema,
  upsertProviderServiceSchema,
  submitVerificationDetailsSchema,
} from "@/lib/validations/provider";
import { validateUploadedFile, DOCUMENT_UPLOAD_OPTIONS } from "@/lib/validations/file-upload";
import { uploadRestrictedFile, buildStoragePath, STORAGE_BUCKETS } from "@/lib/services/storage";
import { logger } from "@/lib/logger";
import { encryptField } from "@/lib/encryption";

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

  const detailsParsed = submitVerificationDetailsSchema.safeParse({
    dateOfBirth: formData.get("dateOfBirth"),
    trn: formData.get("trn"),
    bankName: formData.get("bankName"),
    bankAccountNumber: formData.get("bankAccountNumber"),
    bankAccountHolderName: formData.get("bankAccountHolderName"),
  });
  if (!detailsParsed.success) return { error: detailsParsed.error.issues[0]?.message };

  const idDocument = formData.get("idDocument");
  const certification = formData.get("certification");
  const proofOfAddress = formData.get("proofOfAddress");
  const policeRecord = formData.get("policeRecord");

  if (!(idDocument instanceof File) || idDocument.size === 0) {
    return { error: "Upload a government-issued ID document." };
  }
  if (!(policeRecord instanceof File) || policeRecord.size === 0) {
    return { error: "Upload a police record or Certificate of Character." };
  }

  const idDocumentError = await validateUploadedFile(idDocument, DOCUMENT_UPLOAD_OPTIONS);
  if (idDocumentError) return { error: idDocumentError };

  const policeRecordError = await validateUploadedFile(policeRecord, DOCUMENT_UPLOAD_OPTIONS);
  if (policeRecordError) return { error: policeRecordError };

  if (certification instanceof File && certification.size > 0) {
    const certificationError = await validateUploadedFile(certification, DOCUMENT_UPLOAD_OPTIONS);
    if (certificationError) return { error: certificationError };
  }

  if (proofOfAddress instanceof File && proofOfAddress.size > 0) {
    const proofOfAddressError = await validateUploadedFile(proofOfAddress, DOCUMENT_UPLOAD_OPTIONS);
    if (proofOfAddressError) return { error: proofOfAddressError };
  }

  let idDocumentPath: string;
  let policeRecordPath: string;
  let certificationPath: string | undefined;
  let proofOfAddressPath: string | undefined;
  try {
    idDocumentPath = await uploadRestrictedFile(
      STORAGE_BUCKETS.providerDocuments,
      buildStoragePath(userId, "id", idDocument),
      idDocument
    );

    policeRecordPath = await uploadRestrictedFile(
      STORAGE_BUCKETS.providerDocuments,
      buildStoragePath(userId, "police", policeRecord),
      policeRecord
    );

    if (certification instanceof File && certification.size > 0) {
      certificationPath = await uploadRestrictedFile(
        STORAGE_BUCKETS.providerDocuments,
        buildStoragePath(userId, "cert", certification),
        certification
      );
    }

    if (proofOfAddress instanceof File && proofOfAddress.size > 0) {
      proofOfAddressPath = await uploadRestrictedFile(
        STORAGE_BUCKETS.providerDocuments,
        buildStoragePath(userId, "address", proofOfAddress),
        proofOfAddress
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
      dateOfBirth: detailsParsed.data.dateOfBirth,
      trn: encryptField(detailsParsed.data.trn),
      bankName: detailsParsed.data.bankName,
      bankAccountNumber: encryptField(detailsParsed.data.bankAccountNumber),
      bankAccountHolderName: detailsParsed.data.bankAccountHolderName,
    },
  });

  const documentUploads: { type: "ID" | "PROOF_OF_ADDRESS" | "CERTIFICATION" | "POLICE_RECORD"; fileUrl: string }[] = [
    { type: "ID", fileUrl: idDocumentPath },
    { type: "POLICE_RECORD", fileUrl: policeRecordPath },
    ...(proofOfAddressPath ? [{ type: "PROOF_OF_ADDRESS" as const, fileUrl: proofOfAddressPath }] : []),
    ...(certificationPath ? [{ type: "CERTIFICATION" as const, fileUrl: certificationPath }] : []),
  ];

  await Promise.all(
    documentUploads.map(({ type, fileUrl }) =>
      prisma.providerDocument.upsert({
        where: { providerId_type: { providerId, type } },
        update: { status: "UNDER_REVIEW", fileUrl },
        create: { providerId, type, status: "UNDER_REVIEW", fileUrl },
      })
    )
  );

  revalidatePath("/provider/profile");
  revalidatePath("/provider/dashboard");
  return { success: true };
}
