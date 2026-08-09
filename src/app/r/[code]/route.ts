import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { REFERRAL_COOKIE_NAME, REFERRAL_COOKIE_MAX_AGE_SECONDS } from "@/lib/referral-cookie";

interface RouteContext {
  params: Promise<{ code: string }>;
}

/**
 * A referral link (platform.com/r/CODE) sets a short-lived cookie and redirects
 * to /login. There's no signup form to carry a referral field through (signup is
 * a passwordless magic link), so the cookie is how the NextAuth createUser event
 * later attributes the new account to this referrer.
 */
export async function GET(request: NextRequest, { params }: RouteContext) {
  const { code } = await params;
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
