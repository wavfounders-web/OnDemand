import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { logger } from "@/lib/logger";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

/**
 * node-postgres emits an 'error' event when a backend closes an otherwise-idle
 * pooled connection (e.g. a proxy/DB idle timeout). Without a handler for it,
 * that error is uncaught and can crash the whole Node process — which is why
 * a single dropped connection previously took down the entire dev server
 * instead of just failing one query. Handling it lets `pg` do what it already
 * does by design: discard the dead client and open a fresh one on next use.
 */
const adapter = new PrismaPg(
  {
    connectionString: process.env.DATABASE_URL ?? process.env.DIRECT_URL!,
    max: 10,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
    keepAlive: true,
  },
  {
    onPoolError: (error) => logger.error("Postgres pool error (idle connection dropped)", error),
    onConnectionError: (error) => logger.error("Postgres connection error", error),
  }
);

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
