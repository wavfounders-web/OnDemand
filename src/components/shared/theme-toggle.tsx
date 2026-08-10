"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";
interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className = "" }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();

  // resolvedTheme is undefined until next-themes reads localStorage/system
  // preference on mount, avoiding a hydration mismatch without a manual effect.
  if (resolvedTheme === undefined) {
    return <div aria-hidden className={`h-10 w-10 ${className}`} />;
  }

  const isDark = resolvedTheme === "dark";

  return (
    <Button variant="unstyled" size="unstyled"
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={`flex h-10 w-10 items-center justify-center rounded-full border border-hairline text-ink-soft transition hover:border-brand-blue-400 hover:text-brand-blue-600 ${className}`}
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  );
}
