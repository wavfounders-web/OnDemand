export const logger = {
  error(message: string, error: unknown): void {
    console.error(`[OnDemand] ${message}`, error);
  },
  warn(message: string): void {
    console.warn(`[OnDemand] ${message}`);
  },
};
