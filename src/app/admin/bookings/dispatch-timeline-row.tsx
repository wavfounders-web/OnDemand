"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

export interface DispatchAttemptRow {
  id: string;
  providerName: string;
  score: number;
  status: string;
  offeredAt: string;
  respondedAt: string | null;
}

const ATTEMPT_STATUS_LABEL: Record<string, string> = {
  PENDING: "Awaiting response",
  ACCEPTED: "Accepted",
  DECLINED: "Declined",
  EXPIRED: "Timed out",
};

const ATTEMPT_STATUS_COLOR: Record<string, string> = {
  PENDING: "bg-brand-blue-100 text-brand-blue-700",
  ACCEPTED: "bg-emerald-100 text-emerald-700",
  DECLINED: "bg-red-100 text-red-700",
  EXPIRED: "bg-panel-subtle text-ink-faint",
};

interface DispatchTimelineRowProps {
  children: ReactNode;
  attempts: DispatchAttemptRow[];
  colSpan: number;
}

export function DispatchTimelineRow({ children, attempts, colSpan }: DispatchTimelineRowProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <tr
        onClick={() => setOpen((prev) => !prev)}
        className="cursor-pointer transition hover:bg-panel-muted"
        aria-expanded={open}
      >
        {children}
        <td className="px-4 py-3 text-right">
          <ChevronDown className={`ml-auto h-4 w-4 text-ink-faint transition-transform ${open ? "rotate-180" : ""}`} />
        </td>
      </tr>
      {open ? (
        <tr>
          <td colSpan={colSpan} className="border-t border-hairline bg-panel-muted px-4 py-4">
            {attempts.length === 0 ? (
              <p className="text-xs text-ink-faint">No dispatch attempts recorded.</p>
            ) : (
              <ol className="space-y-2">
                {attempts.map((attempt, index) => (
                  <li key={attempt.id} className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="w-5 shrink-0 text-ink-faint">{index + 1}.</span>
                    <span className="font-medium text-ink">{attempt.providerName}</span>
                    <span className="text-ink-faint">score {attempt.score.toFixed(1)}</span>
                    <span className={`rounded-full px-2 py-0.5 font-medium ${ATTEMPT_STATUS_COLOR[attempt.status] ?? "bg-panel-subtle text-ink-faint"}`}>
                      {ATTEMPT_STATUS_LABEL[attempt.status] ?? attempt.status}
                    </span>
                    <span className="text-ink-faint">
                      offered {new Date(attempt.offeredAt).toLocaleString("en-JM", { dateStyle: "medium", timeStyle: "short" })}
                    </span>
                    {attempt.respondedAt ? (
                      <span className="text-ink-faint">
                        · responded {new Date(attempt.respondedAt).toLocaleString("en-JM", { dateStyle: "medium", timeStyle: "short" })}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ol>
            )}
          </td>
        </tr>
      ) : null}
    </>
  );
}
