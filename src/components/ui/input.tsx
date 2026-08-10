import { forwardRef, type InputHTMLAttributes } from "react";

/**
 * Shared input primitive. Every call site in this app already has its own
 * bespoke border/padding/background, so this stays headless and only adds
 * the focus-visible ring additively (a box-shadow, so it never collides with
 * a caller's own classes) — the same fix applied ad hoc across several
 * inputs, now available as one import instead of copy-pasted per file.
 */
export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className = "", ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue-500 focus-visible:ring-offset-2 ${className}`}
        {...props}
      />
    );
  },
);

Input.displayName = "Input";
