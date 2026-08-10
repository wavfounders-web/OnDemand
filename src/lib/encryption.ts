import { createCipheriv, createDecipheriv, randomBytes, hkdfSync } from "crypto";

/**
 * Application-level AES-256-GCM encryption for sensitive fields stored at
 * rest (provider TRN / bank account number), so a database or backup leak
 * doesn't hand over those values in plaintext.
 *
 * The key is derived from AUTH_SECRET (NextAuth's own required production
 * secret) via HKDF, rather than a dedicated PII_ENCRYPTION_KEY env var --
 * deliberately, so this doesn't need a new secret provisioned on top of one
 * that's already required and already set. The fixed HKDF "info" label below
 * is what keeps this key cryptographically independent from whatever
 * NextAuth itself derives from the same root secret for JWT signing; it must
 * never change once real data has been encrypted, or existing rows stop
 * decrypting.
 */
const ALGORITHM = "aes-256-gcm";
const IV_LENGTH_BYTES = 12;
const HKDF_INFO = "ondemand-pii-field-encryption-v1";

function getKey(): Buffer {
  const rootSecret = process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET;
  if (!rootSecret) {
    throw new Error("AUTH_SECRET (or NEXTAUTH_SECRET) is not configured -- required for PII field encryption.");
  }
  return Buffer.from(hkdfSync("sha256", rootSecret, "", HKDF_INFO, 32));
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
