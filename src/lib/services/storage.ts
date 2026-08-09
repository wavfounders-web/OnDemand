import { createSupabaseServiceClient } from "@/lib/supabase/server";
import { logger } from "@/lib/logger";
import { getFileExtension } from "@/lib/validations/file-upload";

export const STORAGE_BUCKETS = {
  bookingPhotos: "booking-photos",
  providerDocuments: "provider-documents",
} as const;

/**
 * Builds a storage path from a random UUID + the file's validated extension —
 * never the raw user-supplied filename, which would otherwise flow unsanitized
 * into the storage key (path-traversal-ish characters, unicode tricks, length).
 * `prefix` is just a human-readable label in the bucket, not load-bearing.
 */
export function buildStoragePath(userId: string, prefix: string, file: File): string {
  return `${userId}/${prefix}-${crypto.randomUUID()}${getFileExtension(file.name)}`;
}

const ensuredBuckets = new Set<string>();

async function ensureBucket(bucket: string, isPublic: boolean): Promise<void> {
  if (ensuredBuckets.has(bucket)) return;

  const supabase = createSupabaseServiceClient();
  const { error } = await supabase.storage.createBucket(bucket, { public: isPublic });
  if (error && !error.message.toLowerCase().includes("already exists")) {
    logger.error(`Failed to ensure Supabase bucket "${bucket}"`, error);
  }
  ensuredBuckets.add(bucket);
}

export async function uploadPublicFile(
  bucket: string,
  path: string,
  file: File
): Promise<string> {
  await ensureBucket(bucket, true);

  const supabase = createSupabaseServiceClient();
  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    contentType: file.type,
    upsert: true,
  });
  if (error) {
    throw new Error(`Upload failed: ${error.message}`);
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}

/** Restricted bucket for ID/certification documents — only admin + the owning provider should read these. */
export async function uploadRestrictedFile(
  bucket: string,
  path: string,
  file: File
): Promise<string> {
  await ensureBucket(bucket, false);

  const supabase = createSupabaseServiceClient();
  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    contentType: file.type,
    upsert: true,
  });
  if (error) {
    throw new Error(`Upload failed: ${error.message}`);
  }

  return path;
}

export async function getSignedUrl(bucket: string, path: string, expiresInSeconds = 3600): Promise<string> {
  const supabase = createSupabaseServiceClient();
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, expiresInSeconds);
  if (error || !data) {
    throw new Error(`Could not create signed URL: ${error?.message}`);
  }
  return data.signedUrl;
}
