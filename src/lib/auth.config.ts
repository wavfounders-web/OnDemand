import type { NextAuthConfig } from "next-auth";

const CLIENT_PREFIX = "/client";
const PROVIDER_PREFIX = "/provider";
const ADMIN_PREFIX = "/admin";

export const authConfig: NextAuthConfig = {
  pages: {
    signIn: "/login",
    verifyRequest: "/verify-request",
    error: "/login",
  },
  session: {
    strategy: "jwt",
  },
  providers: [],
  callbacks: {
    // DB-free: only reshapes fields already baked into the JWT. Shared by both the
    // full auth.ts config and the edge-safe proxy.ts config so `auth.user.isClient`
    // etc. are available wherever `authorized()` runs.
    async session({ session, token }) {
      session.user.id = token.id;
      session.user.isClient = token.isClient;
      session.user.isProvider = token.isProvider;
      session.user.isAdmin = token.isAdmin;
      session.user.providerProfileId = token.providerProfileId;
      session.user.providerVerificationStatus = token.providerVerificationStatus;
      session.user.photoUrl = token.photoUrl;
      return session;
    },
    authorized({ auth, request }) {
      const { pathname } = request.nextUrl;
      const user = auth?.user;

      if (pathname.startsWith(ADMIN_PREFIX)) {
        return Boolean(user?.isAdmin);
      }
      if (pathname.startsWith(PROVIDER_PREFIX)) {
        return Boolean(user?.isProvider);
      }
      if (pathname.startsWith(CLIENT_PREFIX)) {
        return Boolean(user?.isClient);
      }
      return true;
    },
  },
};
