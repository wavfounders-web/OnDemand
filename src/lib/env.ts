import { z } from "zod";

/**
 * Validated once at module load (imported from `src/lib/auth.ts`, the earliest
 * real request-time entry point every protected page goes through). A missing
 * or empty required var fails immediately with a clear message here, instead of
 * surfacing later as a confusing downstream error (a Stripe call failing with
 * "Invalid API Key" three files away from where the env var was actually read).
 */
const envSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  RESEND_API_KEY: z.string().min(1, "RESEND_API_KEY is required"),
  STRIPE_SECRET_KEY: z.string().min(1, "STRIPE_SECRET_KEY is required"),
  STRIPE_WEBHOOK_SECRET: z.string().min(1, "STRIPE_WEBHOOK_SECRET is required"),
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: z.string().min(1, "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is required"),
  NEXT_PUBLIC_SUPABASE_URL: z.string().min(1, "NEXT_PUBLIC_SUPABASE_URL is required"),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1, "NEXT_PUBLIC_SUPABASE_ANON_KEY is required"),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1, "SUPABASE_SERVICE_ROLE_KEY is required"),
  NEXT_PUBLIC_APP_URL: z.string().min(1, "NEXT_PUBLIC_APP_URL is required"),
  // AES-256 key (32 raw bytes, base64-encoded) for encrypting provider TRN/bank
  // account fields at rest. Generate with: node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
  PII_ENCRYPTION_KEY: z
    .string()
    .min(1, "PII_ENCRYPTION_KEY is required")
    .refine((value) => Buffer.from(value, "base64").length === 32, {
      message: "PII_ENCRYPTION_KEY must be a base64-encoded 32-byte (AES-256) key",
    }),
  // Optional: only needed to enable the "Continue with Google" signup option.
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
});

function validateEnv(): void {
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    const missing = result.error.issues.map((issue) => issue.path.join(".")).join(", ");
    throw new Error(
      `Invalid environment configuration, missing or empty: ${missing}. Check .env.local against .env.local.example.`
    );
  }
}

validateEnv();
