"use client";

import { useEffect, useMemo } from "react";
import { AlertTriangle } from "lucide-react";
import { ErrorState } from "@/components/shared/error-state";
import { logger } from "@/lib/logger";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ProviderPortalError({ error, reset }: ErrorPageProps) {
  const reference = useMemo(() => error.digest ?? crypto.randomUUID().slice(0, 8).toUpperCase(), [error.digest]);

  useEffect(() => {
    logger.error(`Provider portal error (ref: ${reference})`, error);
  }, [error, reference]);

  return (
    <ErrorState
      icon={AlertTriangle}
      title="This section hit a snag"
      description="Something went wrong loading this part of the app. Your jobs and earnings are safe."
      reference={reference}
      actions={[
        { label: "Try again", onClick: reset },
        { label: "Go home", href: "/provider/dashboard" },
      ]}
    />
  );
}
