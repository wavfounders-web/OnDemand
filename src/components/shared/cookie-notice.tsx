"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
const STORAGE_KEY = "ondemand-cookie-notice-dismissed";

export function CookieNotice() {
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    // localStorage doesn't exist during SSR, so the real value can only be read
    // client-side after mount -- this is the one legitimate case for setState
    // directly in an effect (there's no server-renderable equivalent).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDismissed(window.localStorage.getItem(STORAGE_KEY) === "true");
  }, []);

  if (dismissed) return null;

  function handleDismiss() {
    window.localStorage.setItem(STORAGE_KEY, "true");
    setDismissed(true);
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-hairline bg-panel/95 px-4 py-4 backdrop-blur sm:px-6">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-ink-soft">
          We use only essential cookies to keep you signed in. No tracking or marketing cookies.{" "}
          <Link href="/cookies" className="font-medium text-brand-blue-600 underline">
            Learn more
          </Link>
        </p>
        <Button variant="unstyled" size="unstyled"
          type="button"
          onClick={handleDismiss}
          className="shrink-0 rounded-full bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800"
        >
          Got it
        </Button>
      </div>
    </div>
  );
}
