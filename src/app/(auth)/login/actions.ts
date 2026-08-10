"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { emailSchema } from "@/lib/validations/auth";
import { DEMO_ACCOUNTS } from "@/lib/demo-accounts";
import { isRateLimited } from "@/lib/rate-limit";
import { dashboardPathFor } from "@/lib/dashboard-path";

export interface LoginActionState {
  error?: string;
  success?: boolean;
}

const ALLOWED_REDIRECTS = new Set([
  "/",
  "/client/dashboard",
  "/provider/dashboard",
  "/admin/dashboard",
]);

const MAGIC_LINK_MAX_ATTEMPTS = 5;
const MAGIC_LINK_WINDOW_MS = 15 * 60 * 1000;

export async function requestMagicLinkAction(
  _prevState: LoginActionState,
  formData: FormData
): Promise<LoginActionState> {
  const parsed = emailSchema.safeParse(formData.get("email"));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Enter a valid email address." };
  }

  if (await isRateLimited(`magic-link:${parsed.data}`, MAGIC_LINK_MAX_ATTEMPTS, MAGIC_LINK_WINDOW_MS)) {
    return { error: "Too many sign-in attempts for this email. Please try again in a few minutes." };
  }

  const existingUser = await prisma.user.findUnique({ where: { email: parsed.data } });
  const redirectTo = existingUser ? dashboardPathFor(existingUser) : "/client/dashboard";

  try {
    await signIn("resend", { email: parsed.data, redirectTo });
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

  const requestedRedirect = formData.get("redirectTo");
  const redirectTo =
    typeof requestedRedirect === "string" && ALLOWED_REDIRECTS.has(requestedRedirect)
      ? requestedRedirect
      : "/";

  await signIn("demo-login", { email, redirectTo });
}
