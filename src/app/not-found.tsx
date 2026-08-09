"use client";

import { MapPinOff } from "lucide-react";
import { ErrorState } from "@/components/shared/error-state";

export default function NotFound() {
  return (
    <ErrorState
      icon={MapPinOff}
      title="We couldn't find that page"
      description="The link may be outdated, or the address may have been entered incorrectly."
      actions={[{ label: "Go home", href: "/" }]}
    />
  );
}
