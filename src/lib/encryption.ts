import { createCipheriv, createDecipheriv, randomBytes } from "crypto";

/**
 * Application-level AES-256-GCM encryption for sensitive fields stored at
 * rest (provider TRN / bank account number), so a database or backup leak
 * doesn't hand over those values in plaintext. Key comes from
 * PII_ENCRYPTION_KEY (validated in src/lib/env.ts), never hardcoded.
 */
const ALGORITHM = "aes-256-gcm";
const IV_LENGTH_BYTES = 12;

function getKey(): Buffer {
  return Buffer.from(process.env.PII_ENCRYPTION_KEY as string, "base64");
}

/** Encrypts a plaintext string for storage. Format: base64(iv):base64(authTag):base64(ciphertext) */
export function encryptField(plaintext: string): string {
  const iv = randomBytes(IV_LENGTH_BYTES);
  const cipher = createCipheriv(ALGORITHM, getKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return [iv.toString("base64"), authTag.toString("base64"), ciphertext.toString("base64")].join(":");
}

/** Decrypts a value produced by encryptField. */
export function decryptField(stored: string): string {
  const [ivB64, authTagB64, ciphertextB64] = stored.split(":");
  if (!ivB64 || !authTagB64 || !ciphertextB64) {
    throw new Error("Malformed encrypted field value.");
  }

  const decipher = createDecipheriv(ALGORITHM, getKey(), Buffer.from(ivB64, "base64"));
  decipher.setAuthTag(Buffer.from(authTagB64, "base64"));
  const plaintext = Buffer.concat([decipher.update(Buffer.from(ciphertextB64, "base64")), decipher.final()]);
  return plaintext.toString("utf8");
}
