/** Shows only the last 4 characters — used anywhere a bank account number is displayed, even to admins. */
export function maskAccountNumber(accountNumber: string): string {
  const digitsOnly = accountNumber.replace(/\s+/g, "");
  if (digitsOnly.length <= 4) return digitsOnly;
  return `•••• ${digitsOnly.slice(-4)}`;
}
