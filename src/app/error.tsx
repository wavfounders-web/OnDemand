"use client";

import { useEffect, useMemo } from "react";
import { AlertTriangle } from "lucide-react";
import { ErrorState } from "@/components/shared/error-state";
import { logger } from "@/lib/logger";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function RootError({ error, reset }: ErrorPageProps) {
  // Next.js already assigns `digest` (and logs the full error server-side) for
  // errors thrown during server rendering — reuse it as the reference so it
  // correlates with what's in the server logs. Client-thrown errors don't get
  // one, so fall back to a short locally-generated reference.
  const reference = useMemo(() => error.digest ?? crypto.randomUUID().slice(0, 8).toUpperCase(), [error.digest]);

  useEffect(() => {
    logger.error(`Unhandled page error (ref: ${reference})`, error);
  }, [error, reference]);

  return (
    <ErrorState
      icon={AlertTriangle}
      title="Something went wrong"
      description="We hit a snag loading this page. Your account and data are safe — please try again."
      reference={reference}
      actions={[
        { label: "Try again", onClick: reset },
        { label: "Go home", href: "/" },
      ]}
    />
  );
}
