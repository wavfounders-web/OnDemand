"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { Parish } from "@/generated/prisma/enums";

export interface FormActionState {
  error?: string;
}

async function requireUserId(): Promise<string> {
  const session = await auth();
  if (!session?.user) throw new Error("Not authenticated.");
  return session.user.id;
}

export async function addAddressAction(_prevState: FormActionState, formData: FormData): Promise<FormActionState> {
  const userId = await requireUserId();

  const label = formData.get("label");
  const addressLine = formData.get("addressLine");
  const parish = formData.get("parish");
  const isPrimary = formData.get("isPrimary") === "on";

  if (typeof label !== "string" || label.trim().length === 0) return { error: "Give this address a label." };
  if (typeof addressLine !== "string" || addressLine.trim().length === 0) return { error: "Enter the address." };
  if (typeof parish !== "string") return { error: "Choose a parish." };

  await prisma.$transaction(async (tx) => {
    if (isPrimary) {
      await tx.savedAddress.updateMany({ where: { userId, isPrimary: true }, data: { isPrimary: false } });
    }
    const existingCount = await tx.savedAddress.count({ where: { userId } });
    await tx.savedAddress.create({
      data: {
        userId,
        label: label.trim(),
        addressLine: addressLine.trim(),
        parish: parish as Parish,
        isPrimary: isPrimary || existingCount === 0,
      },
    });
  });

  revalidatePath("/client/profile/addresses");
  return {};
}

export async function deleteAddressAction(addressId: string): Promise<void> {
  const userId = await requireUserId();
  await prisma.savedAddress.deleteMany({ where: { id: addressId, userId } });
  revalidatePath("/client/profile/addresses");
}

export async function setPrimaryAddressAction(addressId: string): Promise<void> {
  const userId = await requireUserId();
  await prisma.$transaction([
    prisma.savedAddress.updateMany({ where: { userId, isPrimary: true }, data: { isPrimary: false } }),
    prisma.savedAddress.updateMany({ where: { id: addressId, userId }, data: { isPrimary: true } }),
  ]);
  revalidatePath("/client/profile/addresses");
}
