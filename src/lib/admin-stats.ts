export interface PeriodStats {
  /** Percent change vs. the prior period, rounded. Null when the prior period had zero activity. */
  deltaPct: number | null;
  /** One value per day in the current period, oldest to newest — feeds the dashboard sparklines. */
  dailyValues: number[];
}

/**
 * Computes a day-by-day series for the current N-day period plus the percent change
 * against the prior N-day period, given a function that sums/counts activity for a
 * date range. Works for both row counts (User/Booking) and amount sums (Payment).
 */
export async function getPeriodStats(
  valueForRange: (start: Date, end: Date) => Promise<number>,
  days = 7
): Promise<PeriodStats> {
  const now = new Date();
  const dayMs = 24 * 60 * 60 * 1000;

  const dailyValues = await Promise.all(
    Array.from({ length: days }, (_, index) => {
      const start = new Date(now.getTime() - (days - index) * dayMs);
      const end = new Date(now.getTime() - (days - index - 1) * dayMs);
      return valueForRange(start, end);
    })
  );

  const currentTotal = dailyValues.reduce((sum, value) => sum + value, 0);

  const previousStart = new Date(now.getTime() - 2 * days * dayMs);
  const previousEnd = new Date(now.getTime() - days * dayMs);
  const previousTotal = await valueForRange(previousStart, previousEnd);

  const deltaPct =
    previousTotal === 0
      ? currentTotal > 0
        ? 100
        : null
      : Math.round(((currentTotal - previousTotal) / previousTotal) * 100);

  return { deltaPct, dailyValues };
}
