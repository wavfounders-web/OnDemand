"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/lib/auth";
import { emailSchema } from "@/lib/validations/auth";

export interface LoginActionState {
  error?: string;
  success?: boolean;
}

const DEMO_ACCOUNTS = new Set([
  "client@ondemand.demo",
  "marcia.plumbing@ondemand.demo",
  "admin@ondemand.demo",
]);

export async function requestMagicLinkAction(
  _prevState: LoginActionState,
  formData: FormData
): Promise<LoginActionState> {
  const parsed = emailSchema.safeParse(formData.get("email"));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Enter a valid email address." };
  }

  try {
    await signIn("resend", { email: parsed.data, redirectTo: "/" });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Could not send the sign-in email. Please try again." };
    }
    throw error;
  }

  return { success: true };
}

export async function demoSignInAction(formData: FormData): Promise<void> {
  const email = formData.get("email");
  if (typeof email !== "string" || !DEMO_ACCOUNTS.has(email)) {
    throw new Error("Unknown demo account.");
  }

  const redirectTo = formData.get("redirectTo");
  await signIn("demo-login", {
    email,
    redirectTo: typeof redirectTo === "string" ? redirectTo : "/",
  });
}
