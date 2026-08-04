import NextAuth from "next-auth";
import Resend from "next-auth/providers/resend";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import { authConfig } from "@/lib/auth.config";

const isDemoModeEnabled = process.env.DEMO_MODE === "true";

export const { handlers, auth, signIn, signOut, unstable_update: updateSession } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma),
  providers: [
    Resend({
      apiKey: process.env.RESEND_API_KEY,
      from: process.env.EMAIL_FROM ?? "OnDemand <onboarding@resend.dev>",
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
        if (!email || !email.endsWith("@ondemand.demo")) return null;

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
        }
      }

      return token;
    },
  },
});
