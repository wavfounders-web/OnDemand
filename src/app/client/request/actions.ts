"use server";

import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { createDispatchedBooking } from "@/lib/services/dispatch";
import { BookingError } from "@/lib/services/booking";
import { createDispatchRequestSchema } from "@/lib/validations/booking";
import { validateUploadedFile, IMAGE_UPLOAD_OPTIONS } from "@/lib/validations/file-upload";
import { uploadPublicFile, buildStoragePath, STORAGE_BUCKETS } from "@/lib/services/storage";
import type { Parish } from "@/generated/prisma/enums";

export interface RequestActionState {
  error?: string;
}

function resolveScheduledDate(availability: string, scheduledDate: Date | undefined): Date {
  const now = new Date();
  const hour = 60 * 60 * 1000;

  switch (availability) {
    case "NOW":
      return new Date(now.getTime() + 0.5 * hour);
    case "WITHIN_HOUR":
      return new Date(now.getTime() + hour);
    case "TODAY":
      return new Date(now.getTime() + 4 * hour);
    case "TOMORROW": {
      const tomorrow = new Date(now.getTime() + 24 * hour);
      tomorrow.setHours(9, 0, 0, 0);
      return tomorrow;
    }
    case "SCHEDULE_LATER":
      return scheduledDate ?? new Date(now.getTime() + 24 * hour);
    default:
      return new Date(now.getTime() + hour);
  }
}

export async function createDispatchRequestAction(
  _prevState: RequestActionState,
  formData: FormData
): Promise<RequestActionState> {
  const session = await auth();
  if (!session?.user?.isClient) {
    return { error: "You must be signed in as a client." };
  }

  const parsed = createDispatchRequestSchema.safeParse({
    categoryId: formData.get("categoryId"),
    description: formData.get("description"),
    addressLine: formData.get("addressLine"),
    parish: formData.get("parish"),
    availability: formData.get("availability"),
    scheduledDate: formData.get("scheduledDate") || undefined,
    budgetTier: formData.get("budgetTier"),
    customBudgetAmount: formData.get("customBudgetAmount") || undefined,
    latitude: formData.get("latitude") || undefined,
    longitude: formData.get("longitude") || undefined,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form for errors." };
  }

  const photoFiles = formData
    .getAll("photos")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);

  const photos: string[] = [];
  for (const file of photoFiles.slice(0, 5)) {
    if (await validateUploadedFile(file, IMAGE_UPLOAD_OPTIONS)) continue;
    try {
      const path = buildStoragePath(session.user.id, "photo", file);
      const url = await uploadPublicFile(STORAGE_BUCKETS.bookingPhotos, path, file);
      photos.push(url);
    } catch {
      // Photos are supplementary context — skip a failed upload rather than blocking the request.
    }
  }

  let bookingId: string;
  try {
    const booking = await createDispatchedBooking({
      clientId: session.user.id,
      categoryId: parsed.data.categoryId,
      scheduledDate: resolveScheduledDate(parsed.data.availability, parsed.data.scheduledDate),
      description: parsed.data.description,
      addressLine: parsed.data.addressLine,
      parish: parsed.data.parish as Parish,
      latitude: parsed.data.latitude,
      longitude: parsed.data.longitude,
      photos,
      budgetTier: parsed.data.budgetTier,
      customBudgetAmount: parsed.data.customBudgetAmount,
    });
    bookingId = booking.id;
  } catch (error) {
    if (error instanceof BookingError) return { error: error.message };
    throw error;
  }

  redirect(`/client/bookings/${bookingId}`);
}
