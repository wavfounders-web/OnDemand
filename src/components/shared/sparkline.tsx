import { useId } from "react";

interface SparklineProps {
  data: number[];
  width?: number;
  height?: number;
  className?: string;
}

export function Sparkline({ data, width = 112, height = 36, className = "" }: SparklineProps) {
  const gradientId = useId();
  if (data.length < 2) return null;

  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const step = width / (data.length - 1);

  const linePoints = data.map((value, index) => {
    const x = index * step;
    const y = height - ((value - min) / range) * height;
    return [x, y] as const;
  });

  const linePointsAttr = linePoints.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const areaPointsAttr = `0,${height} ${linePointsAttr} ${width},${height}`;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className={className} aria-hidden>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity={0.35} />
          <stop offset="100%" stopColor="currentColor" stopOpacity={0} />
        </linearGradient>
      </defs>
      <polygon points={areaPointsAttr} fill={`url(#${gradientId})`} stroke="none" />
      <polyline
        points={linePointsAttr}
        fill="none"
        strokeWidth={2}
        className="stroke-current"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
