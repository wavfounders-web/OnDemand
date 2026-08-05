/**
 * The exact set of seeded accounts demo-login is allowed to authenticate as.
 * Deliberately narrower than "any @ondemand.demo user" so a direct call to
 * the NextAuth credentials endpoint can't log in as one of the other seeded
 * provider accounts that aren't exposed as a button on the login page.
 */
export const DEMO_ACCOUNTS = new Set([
  "client@ondemand.demo",
  "marcia.plumbing@ondemand.demo",
  "admin@ondemand.demo",
]);
