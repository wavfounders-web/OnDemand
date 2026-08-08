interface BarChartProps {
  data: { label: string; value: number }[];
  height?: number;
  formatValue?: (value: number) => string;
}

export function BarChart({ data, height = 140, formatValue = (value) => String(value) }: BarChartProps) {
  const max = Math.max(...data.map((point) => point.value), 1);

  return (
    <div className="flex items-end gap-1.5" style={{ height }}>
      {data.map((point) => {
        const barHeight = Math.max(4, (point.value / max) * (height - 24));
        return (
          <div key={point.label} className="group flex flex-1 flex-col items-center gap-1.5">
            <div className="relative flex w-full flex-1 items-end justify-center">
              <span className="pointer-events-none absolute -top-5 whitespace-nowrap text-[11px] font-medium text-ink-faint opacity-0 transition-opacity group-hover:opacity-100">
                {formatValue(point.value)}
              </span>
              <div
                className="w-full rounded-t-md bg-brand-green-400 transition-colors group-hover:bg-brand-green-600"
                style={{ height: barHeight }}
              />
            </div>
            <span className="text-[10px] text-ink-faint">{point.label}</span>
          </div>
        );
      })}
    </div>
  );
}
