import { forwardRef, type ButtonHTMLAttributes } from "react";

const VARIANT_CLASSES = {
  primary: "bg-neutral-900 text-white hover:bg-neutral-800 disabled:opacity-50",
  outline:
    "border border-hairline-strong bg-panel text-ink-soft hover:border-brand-green-400 hover:text-brand-green-600 disabled:opacity-50",
  ghost: "text-ink-soft hover:bg-panel-subtle disabled:opacity-50",
  // Escape hatch for migrating existing one-off buttons: contributes no preset
  // classes, so the caller's own className fully controls appearance and this
  // primitive only adds the shared focus-visible ring below.
  unstyled: "",
} as const;

const SIZE_CLASSES = {
  default: "rounded-lg px-4 py-2.5 text-sm font-medium",
  icon: "flex h-10 w-10 items-center justify-center rounded-full",
  unstyled: "",
} as const;

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof VARIANT_CLASSES;
  size?: keyof typeof SIZE_CLASSES;
}

/**
 * Shared button primitive. Carries the focus-visible ring by default so call
 * sites can't accidentally strip it the way several hand-rolled buttons did
 * (see impeccable audit, focus-indicator finding).
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "default", className = "", type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={`transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue-600 focus-visible:ring-offset-2 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
        {...props}
      />
    );
  },
);

Button.displayName = "Button";
