"use client";

import { useEffect, useState } from "react";

export function OfferCountdown({ expiresAt }: { expiresAt: string }) {
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    function tick() {
      const now = new Date();
      setRemaining(Math.max(0, Math.floor((new Date(expiresAt).getTime() - now.getTime()) / 1000)));
    }
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [expiresAt]);

  if (remaining === null) return null;
  if (remaining <= 0) {
    return <span className="text-xs font-medium text-red-600">Offer expiring…</span>;
  }

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;

  return (
    <span className={`text-xs font-medium ${remaining <= 15 ? "text-red-600" : "text-amber-600"}`}>
      {minutes}:{String(seconds).padStart(2, "0")} to respond
    </span>
  );
}
