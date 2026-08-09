/** True for Prisma's unique-constraint-violation error code (P2002). */
export function isUniqueConstraintViolation(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "P2002";
}
