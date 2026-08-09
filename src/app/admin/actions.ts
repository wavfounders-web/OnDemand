"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { resolveDispute } from "@/lib/services/dispute";
import { sendEmailNotification } from "@/lib/services/notifications";
import { slugify } from "@/lib/slugify";
import {
  createCategorySchema,
  toggleCategorySchema,
  verificationDecisionSchema,
  resolveDisputeSchema,
  updatePlatformConfigSchema,
} from "@/lib/validations/admin";

export interface FormActionState {
  error?: string;
  success?: boolean;
}

async function requireAdminId(): Promise<string> {
  const session = await auth();
  if (!session?.user?.isAdmin) throw new Error("Not authenticated as an admin.");
  return session.user.id;
}

export async function createCategoryAction(
  _prevState: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  const adminId = await requireAdminId();
  const parsed = createCategorySchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const existing = await prisma.serviceCategory.findUnique({ where: { name: parsed.data.name } });
  if (existing) return { error: "That category already exists." };

  await prisma.serviceCategory.create({
    data: { name: parsed.data.name, slug: slugify(parsed.data.name), createdById: adminId },
  });

  revalidatePath("/admin/categories");
  return { success: true };
}

export async function toggleCategoryAction(categoryId: string, active: boolean): Promise<void> {
  await requireAdminId();
  const parsed = toggleCategorySchema.parse({ categoryId, active });
  await prisma.serviceCategory.update({ where: { id: parsed.categoryId }, data: { active: parsed.active } });
  revalidatePath("/admin/categories");
}

export async function verificationDecisionAction(
  providerId: string,
  decision: "APPROVED" | "REJECTED",
  _prevState: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  await requireAdminId();
  const parsed = verificationDecisionSchema.safeParse({
    providerId,
    decision,
    notes: formData.get("notes"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  // Guarded: only act if this provider is still PENDING — otherwise a double-submit
  // (or two admins reviewing the same provider) could re-send the decision email
  // twice, or let a stale decision silently overwrite a fresher one.
  const guardResult = await prisma.providerProfile.updateMany({
    where: { id: parsed.data.providerId, verificationStatus: "PENDING" },
    data: { verificationStatus: parsed.data.decision, verificationNotes: parsed.data.notes },
  });
  if (guardResult.count === 0) {
    return { error: "This provider's verification was already decided." };
  }

  const provider = await prisma.providerProfile.findUniqueOrThrow({
    where: { id: parsed.data.providerId },
    include: { user: true },
  });

  await prisma.providerDocument.updateMany({
    where: { providerId: parsed.data.providerId },
    data: { status: parsed.data.decision === "APPROVED" ? "VERIFIED" : "REJECTED" },
  });

  await sendEmailNotification({
    userId: provider.userId,
    email: provider.user.email,
    type: "VERIFICATION_DECISION",
    subject: parsed.data.decision === "APPROVED" ? "You're verified on OnDemand!" : "Verification update",
    html:
      parsed.data.decision === "APPROVED"
        ? "<p>Your provider account is verified. You can now appear in client searches.</p>"
        : `<p>Your verification was not approved. ${parsed.data.notes ?? ""}</p>`,
    text:
      parsed.data.decision === "APPROVED"
        ? "Your provider account is verified. You can now appear in client searches."
        : `Your verification was not approved. ${parsed.data.notes ?? ""}`,
  });

  revalidatePath("/admin/verification");
  return { success: true };
}

export async function toggleSuspensionAction(providerId: string, suspended: boolean): Promise<void> {
  await requireAdminId();
  await prisma.providerProfile.update({ where: { id: providerId }, data: { suspended } });
  revalidatePath("/admin/users");
}

export async function resolveDisputeAction(
  disputeId: string,
  _prevState: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  const adminId = await requireAdminId();
  const parsed = resolveDisputeSchema.safeParse({
    disputeId,
    resolution: formData.get("resolution"),
    resolutionNotes: formData.get("resolutionNotes"),
    restoreBookingStatus: formData.get("restoreBookingStatus"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  await resolveDispute({
    disputeId: parsed.data.disputeId,
    resolvedById: adminId,
    resolution: parsed.data.resolution,
    resolutionNotes: parsed.data.resolutionNotes,
    restoreBookingStatus: parsed.data.restoreBookingStatus,
  });

  revalidatePath("/admin/disputes");
  return { success: true };
}

export async function updatePlatformConfigAction(
  _prevState: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  await requireAdminId();
  const parsed = updatePlatformConfigSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  await prisma.platformConfig.upsert({
    where: { id: 1 },
    create: { id: 1, ...parsed.data },
    update: parsed.data,
  });

  revalidatePath("/admin/settings");
  return { success: true };
}
