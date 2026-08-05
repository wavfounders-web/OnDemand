export interface FileValidationOptions {
  allowedTypes: readonly string[];
  maxSizeBytes: number;
}

export const IMAGE_UPLOAD_OPTIONS: FileValidationOptions = {
  allowedTypes: ["image/jpeg", "image/png", "image/webp"],
  maxSizeBytes: 5 * 1024 * 1024,
};

export const DOCUMENT_UPLOAD_OPTIONS: FileValidationOptions = {
  allowedTypes: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
  maxSizeBytes: 10 * 1024 * 1024,
};

/** Returns an error message if the file fails validation, or null if it's fine. */
export function validateUploadedFile(file: File, options: FileValidationOptions): string | null {
  if (!options.allowedTypes.includes(file.type)) {
    return "Unsupported file type.";
  }
  if (file.size > options.maxSizeBytes) {
    return `File is too large (max ${Math.round(options.maxSizeBytes / (1024 * 1024))}MB).`;
  }
  return null;
}
