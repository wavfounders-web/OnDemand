export function dashboardPathFor(user: { isAdmin: boolean; isProvider: boolean }): string {
  if (user.isAdmin) return "/admin/dashboard";
  if (user.isProvider) return "/provider/dashboard";
  return "/client/dashboard";
}
