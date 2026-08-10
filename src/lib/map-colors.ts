/**
 * Literal color values for react-leaflet `pathOptions`, which can't read CSS
 * custom properties. Keep these in sync with the brand tokens in
 * src/app/globals.css (--color-brand-blue-* / --color-brand-green-*) — those
 * tokens aren't redefined in `.dark`, so a single constant per color is
 * correct for both themes.
 */
export const MAP_COLORS = {
  brandBlue500: "#2563eb",
  brandBlue600: "#1d4ed8",
  brandGreen500: "#10b981",
  brandGreen600: "#059669",
} as const;
