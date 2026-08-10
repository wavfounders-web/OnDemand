import "@/lib/env";
import NextAuth from "next-auth";
import Resend from "next-auth/providers/resend";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import { authConfig } from "@/lib/auth.config";
import { DEMO_ACCOUNTS } from "@/lib/demo-accounts";
import { grantXp } from "@/lib/services/xp";
import { getPlatformConfig } from "@/lib/services/platform-config";
import { generateUniqueReferralCode, captureReferralSignup } from "@/lib/services/referral";
import { REFERRAL_COOKIE_NAME } from "@/lib/referral-cookie";
import { isRateLimited } from "@/lib/rate-limit";

const PASSWORD_LOGIN_MAX_ATTEMPTS = 5;
const PASSWORD_LOGIN_WINDOW_MS = 15 * 60 * 1000;

/**
 * Hard-gated on Vercel's own VERCEL_ENV in addition to the DEMO_MODE flag --
 * deliberately not NODE_ENV, since `next start` (used for local production-
 * build testing) also sets NODE_ENV=production and would otherwise disable
 * demo mode locally too. VERCEL_ENV is only ever "production" on the actual
 * deployed production site (undefined locally, "preview" on preview
 * deployments), so this guard closes the real risk -- accidentally leaving
 * DEMO_MODE=true on the live public deployment -- without breaking local
 * testing. Demo mode can still be enabled on preview deployments if wanted.
 */
const isDemoModeEnabled = process.env.DEMO_MODE === "true" && process.env.VERCEL_ENV !== "production";

const prismaAdapter = PrismaAdapter(prisma);

export const { handlers, auth, signIn, signOut, unstable_update: updateSession } = NextAuth({
  ...authConfig,
  adapter: {
    ...prismaAdapter,
    // Magic-link sign-in only ever supplies an email — there's no name yet. The
    // User.name column is NOT NULL (every other part of the app displays it as a
    // plain string), so fall back to the local part of the email rather than
    // relaxing that constraint everywhere else just for this one creation path.
    createUser: (data) =>
      prismaAdapter.createUser!({
        ...data,
        name: data.name?.trim() ? data.name : data.email.split("@")[0],
      }),
  },
  providers: [
    Resend({
      apiKey: process.env.RESEND_API_KEY,
      from: process.env.EMAIL_FROM ?? "OnDemand <onboarding@resend.dev>",
    }),
    // Only registered when real OAuth credentials are configured, so an
    // unconfigured deployment doesn't expose a Google button that errors
    // when clicked.
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          Google({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          }),
        ]
      : []),
    Credentials({
      id: "password-login",
      name: "Email and password",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = typeof credentials?.email === "string" ? credentials.email.trim().toLowerCase() : null;
        const password = typeof credentials?.password === "string" ? credentials.password : null;
        if (!email || !password) return null;

        if (await isRateLimited(`password-login:${email}`, PASSWORD_LOGIN_MAX_ATTEMPTS, PASSWORD_LOGIN_WINDOW_MS)) {
          return null;
        }

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user?.passwordHash) return null;

        const isValid = await bcrypt.compare(password, user.passwordHash);
        return isValid ? user : null;
      },
    }),
    Credentials({
      id: "demo-login",
      name: "Demo login",
      credentials: {
        email: { label: "Email", type: "text" },
      },
      async authorize(credentials) {
        if (!isDemoModeEnabled) return null;

        const email = typeof credentials?.email === "string" ? credentials.email : null;
        if (!email || !DEMO_ACCOUNTS.has(email)) return null;

        const user = await prisma.user.findUnique({ where: { email } });
        return user ?? null;
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async jwt({ token, user, trigger }) {
      if (user?.id) {
        token.id = user.id;
      }

      if (user?.id || trigger === "update") {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.id as string },
          include: { providerProfile: true },
        });

        if (dbUser) {
          token.isClient = dbUser.isClient;
          token.isProvider = dbUser.isProvider;
          token.isAdmin = dbUser.isAdmin;
          token.providerProfileId = dbUser.providerProfile?.id ?? null;
          token.providerVerificationStatus = dbUser.providerProfile?.verificationStatus ?? null;
          token.photoUrl = dbUser.photoUrl;
        }
      }

      return token;
    },
  },
  events: {
    async createUser({ user }) {
      if (!user.id) return;

      const referralCode = await generateUniqueReferralCode(user.name ?? "User");
      await prisma.user.update({ where: { id: user.id }, data: { referralCode } });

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
    },
  },
});
