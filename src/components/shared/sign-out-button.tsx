"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";
export function SignOutButton() {
  return (
    <Button variant="unstyled" size="unstyled"
      type="button"
      onClick={() => signOut({ redirectTo: "/" })}
      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-faint transition hover:bg-panel-subtle hover:text-ink"
    >
      <LogOut className="h-4 w-4" />
      Sign out
    </Button>
  );
}
