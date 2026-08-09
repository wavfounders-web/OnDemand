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

/**
 * Returns an error message if the file fails validation, or null if it's fine.
 * Checks both the declared MIME type (spoofable via the browser's File object)
 * and the filename extension — requiring both to match the allowlist raises the
 * bar over trusting either alone, though neither substitutes for real content/
 * magic-byte sniffing, which is out of scope here.
 */
export function validateUploadedFile(file: File, options: FileValidationOptions): string | null {
  if (!options.allowedTypes.includes(file.type)) {
    return "Unsupported file type.";
  }
  if (!options.allowedExtensions.includes(getFileExtension(file.name))) {
    return "Unsupported file extension.";
  }
  if (file.size > options.maxSizeBytes) {
    return `File is too large (max ${Math.round(options.maxSizeBytes / (1024 * 1024))}MB).`;
  }
  return null;
}
