"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth, updateSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parishSchema } from "@/lib/validations/booking";

export interface FormActionState {
  error?: string;
  success?: boolean;
}

const updateProfileSchema = z.object({
  name: z.string().trim().min(2, "Enter your name."),
  phone: z.string().trim().max(30).optional(),
  parish: parishSchema,
});

export async function updateClientProfileAction(
  _prevState: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  const session = await auth();
  if (!session?.user) return { error: "Not authenticated." };

  const parsed = updateProfileSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone"),
    parish: formData.get("parish"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  await prisma.user.update({
    where: { id: session.user.id },
    data: { name: parsed.data.name, phone: parsed.data.phone, parish: parsed.data.parish },
  });

  revalidatePath("/client/profile");
  return { success: true };
}

export async function becomeProviderAction(): Promise<void> {
  const session = await auth();
  if (!session?.user) redirect("/login");

  await prisma.user.update({ where: { id: session.user.id }, data: { isProvider: true } });
  await prisma.providerProfile.upsert({
    where: { userId: session.user.id },
    update: {},
    create: { userId: session.user.id },
  });
  await updateSession({});

  redirect("/provider/profile");
}
