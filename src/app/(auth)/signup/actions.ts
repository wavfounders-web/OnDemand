"use server";

import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { signIn } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { signUpSchema } from "@/lib/validations/auth";
import { isRateLimited } from "@/lib/rate-limit";
import { generateUniqueReferralCode, captureReferralSignup } from "@/lib/services/referral";
import { grantXp } from "@/lib/services/xp";
import { getPlatformConfig } from "@/lib/services/platform-config";
import { REFERRAL_COOKIE_NAME } from "@/lib/referral-cookie";

export interface SignUpActionState {
  error?: string;
  fieldErrors?: Partial<Record<"name" | "email" | "password" | "confirmPassword", string>>;
}

const SIGNUP_MAX_ATTEMPTS = 5;
const SIGNUP_WINDOW_MS = 15 * 60 * 1000;

export async function signUpAction(
  _prevState: SignUpActionState,
  formData: FormData
): Promise<SignUpActionState> {
  const parsed = signUpSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    const fieldErrors: SignUpActionState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (typeof key === "string" && !(key in fieldErrors)) {
        fieldErrors[key as keyof typeof fieldErrors] = issue.message;
      }
    }
    return { fieldErrors };
  }

  const { name, email, password } = parsed.data;

  if (await isRateLimited(`signup:${email}`, SIGNUP_MAX_ATTEMPTS, SIGNUP_WINDOW_MS)) {
    return { error: "Too many signup attempts. Please try again in a few minutes." };
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { fieldErrors: { email: "An account with this email already exists." } };
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const referralCode = await generateUniqueReferralCode(name);
  const user = await prisma.user.create({
    data: { name, email, passwordHash, referralCode },
  });

  const cookieStore = await cookies();
  const referredByCode = cookieStore.get(REFERRAL_COOKIE_NAME)?.value;
  await captureReferralSignup(user.id, referredByCode);

  const config = await getPlatformConfig();
  await grantXp({
    userId: user.id,
    amount: config.xpAccountCreation,
    reason: "ACCOUNT_CREATED",
    dedupeKey: `account-created:${user.id}`,
  });

  try {
    await signIn("password-login", { email, password, redirectTo: "/client/dashboard" });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Account created, but automatic sign-in failed. Please sign in manually." };
    }
    throw error;
  }

  return {};
}

export async function googleSignUpAction(): Promise<void> {
  await signIn("google", { redirectTo: "/client/dashboard" });
}
