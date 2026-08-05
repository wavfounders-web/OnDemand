"use server";

import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { createBookingRequest, BookingError } from "@/lib/services/booking";
import { createBookingRequestSchema } from "@/lib/validations/booking";
import { validateUploadedFile, IMAGE_UPLOAD_OPTIONS } from "@/lib/validations/file-upload";
import { uploadPublicFile, STORAGE_BUCKETS } from "@/lib/services/storage";

export interface RequestActionState {
  error?: string;
}

export async function submitBookingRequestAction(
  providerId: string,
  _prevState: RequestActionState,
  formData: FormData
): Promise<RequestActionState> {
  const session = await auth();
  if (!session?.user?.isClient) {
    return { error: "You must be signed in as a client." };
  }

  const parsed = createBookingRequestSchema.safeParse({
    providerId,
    categoryId: formData.get("categoryId"),
    scheduledDate: formData.get("scheduledDate"),
    description: formData.get("description"),
    addressLine: formData.get("addressLine"),
    parish: formData.get("parish"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form for errors." };
  }

  const photoFiles = formData
    .getAll("photos")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);

  const photos: string[] = [];
  for (const file of photoFiles.slice(0, 5)) {
    if (validateUploadedFile(file, IMAGE_UPLOAD_OPTIONS)) continue;
    try {
      const path = `${session.user.id}/${Date.now()}-${file.name}`;
      const url = await uploadPublicFile(STORAGE_BUCKETS.bookingPhotos, path, file);
      photos.push(url);
    } catch {
      // Photos are supplementary context for the provider — skip a failed upload rather than blocking the request.
    }
  }

  let bookingId: string;
  try {
    const booking = await createBookingRequest({
      clientId: session.user.id,
      providerId: parsed.data.providerId,
      categoryId: parsed.data.categoryId,
      scheduledDate: parsed.data.scheduledDate,
      description: parsed.data.description,
      addressLine: parsed.data.addressLine,
      parish: parsed.data.parish,
      photos,
    });
    bookingId = booking.id;
  } catch (error) {
    if (error instanceof BookingError) return { error: error.message };
    throw error;
  }

  redirect(`/client/bookings/${bookingId}`);
}
