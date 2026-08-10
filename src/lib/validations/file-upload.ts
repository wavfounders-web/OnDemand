export interface FileValidationOptions {
  allowedTypes: readonly string[];
  allowedExtensions: readonly string[];
  maxSizeBytes: number;
}

export const IMAGE_UPLOAD_OPTIONS: FileValidationOptions = {
  allowedTypes: ["image/jpeg", "image/png", "image/webp"],
  allowedExtensions: [".jpg", ".jpeg", ".png", ".webp"],
  maxSizeBytes: 5 * 1024 * 1024,
};

export const DOCUMENT_UPLOAD_OPTIONS: FileValidationOptions = {
  allowedTypes: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
  allowedExtensions: [".jpg", ".jpeg", ".png", ".webp", ".pdf"],
  maxSizeBytes: 10 * 1024 * 1024,
};

/** Lowercased extension including the dot (e.g. ".pdf"), or "" if the filename has none. */
export function getFileExtension(filename: string): string {
  const lastDot = filename.lastIndexOf(".");
  return lastDot === -1 ? "" : filename.slice(lastDot).toLowerCase();
}

type SniffableType = "image/jpeg" | "image/png" | "image/webp" | "application/pdf";

/**
 * Identifies a file by its leading bytes (magic numbers), independent of
 * whatever MIME type/extension the client claims. A renamed/relabeled file
 * (e.g. a script saved as photo.jpg with image/jpeg set) won't match here.
 */
async function sniffFileSignature(file: File): Promise<SniffableType | null> {
  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());

  if (header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff) return "image/jpeg";
  if (
    header[0] === 0x89 &&
    header[1] === 0x50 &&
    header[2] === 0x4e &&
    header[3] === 0x47 &&
    header[4] === 0x0d &&
    header[5] === 0x0a &&
    header[6] === 0x1a &&
    header[7] === 0x0a
  ) {
    return "image/png";
  }
  if (
    header[0] === 0x52 &&
    header[1] === 0x49 &&
    header[2] === 0x46 &&
    header[3] === 0x46 &&
    header[8] === 0x57 &&
    header[9] === 0x45 &&
    header[10] === 0x42 &&
    header[11] === 0x50
  ) {
    return "image/webp";
  }
  if (header[0] === 0x25 && header[1] === 0x50 && header[2] === 0x44 && header[3] === 0x46) return "application/pdf";

  return null;
}

/**
 * Returns an error message if the file fails validation, or null if it's fine.
 * Checks the declared MIME type, the filename extension, AND the file's actual
 * magic-number signature — requiring all three to agree closes the gap where a
 * relabeled file (correct extension/MIME, wrong content) would otherwise pass.
 */
export async function validateUploadedFile(file: File, options: FileValidationOptions): Promise<string | null> {
  if (!options.allowedTypes.includes(file.type)) {
    return "Unsupported file type.";
  }
  if (!options.allowedExtensions.includes(getFileExtension(file.name))) {
    return "Unsupported file extension.";
  }
  if (file.size > options.maxSizeBytes) {
    return `File is too large (max ${Math.round(options.maxSizeBytes / (1024 * 1024))}MB).`;
  }

  const signature = await sniffFileSignature(file);
  if (!signature || !options.allowedTypes.includes(signature)) {
    return "File content doesn't match its declared type.";
  }

  return null;
}
