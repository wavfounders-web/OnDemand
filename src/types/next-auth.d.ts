import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      isClient: boolean;
      isProvider: boolean;
      isAdmin: boolean;
      providerProfileId: string | null;
      providerVerificationStatus: "PENDING" | "APPROVED" | "REJECTED" | null;
      photoUrl: string | null;
    } & DefaultSession["user"];
  }

  interface User {
    isClient?: boolean;
    isProvider?: boolean;
    isAdmin?: boolean;
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id: string;
    isClient: boolean;
    isProvider: boolean;
    isAdmin: boolean;
    providerProfileId: string | null;
    providerVerificationStatus: "PENDING" | "APPROVED" | "REJECTED" | null;
    photoUrl: string | null;
  }
}
