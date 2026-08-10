import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { REFERRAL_COOKIE_NAME, REFERRAL_COOKIE_MAX_AGE_SECONDS } from "@/lib/referral-cookie";
import { isRateLimited, getClientIp } from "@/lib/rate-limit";

interface RouteContext {
  params: Promise<{ code: string }>;
}

const REFERRAL_LOOKUP_MAX_ATTEMPTS = 20;
const REFERRAL_LOOKUP_WINDOW_MS = 60 * 60 * 1000;

/**
 * A referral link (platform.com/r/CODE) sets a short-lived cookie and redirects
 * to /login. There's no signup form to carry a referral field through (signup is
 * a passwordless magic link), so the cookie is how the NextAuth createUser event
 * later attributes the new account to this referrer.
 */
export async function GET(request: NextRequest, { params }: RouteContext) {
  const { code } = await params;

  if (await isRateLimited(`referral-lookup:${getClientIp(request)}`, REFERRAL_LOOKUP_MAX_ATTEMPTS, REFERRAL_LOOKUP_WINDOW_MS)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const referrer = await prisma.user.findUnique({ where: { referralCode: code }, select: { id: true } });

  const response = NextResponse.redirect(new URL("/login", request.url));
  if (referrer) {
    response.cookies.set(REFERRAL_COOKIE_NAME, code, {
      maxAge: REFERRAL_COOKIE_MAX_AGE_SECONDS,
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });
  }
  return response;
}
