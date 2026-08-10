import path from "path";
import type { NextConfig } from "next";

// Next.js requires 'unsafe-inline' for its own bootstrap/hydration scripts unless a
// per-request nonce is wired through proxy.ts for every route (a bigger change than
// this pass covers). This CSP still meaningfully restricts object embedding, framing,
// and remote content origins -- tightening to a nonce-based script-src is a good
// follow-up before a real public launch.
//
// 'unsafe-eval' is added only in development: React/Turbopack's dev mode uses eval()
// for HMR and reconstructing stack traces. React never uses eval() in production, so
// the production script-src stays free of it.
const SCRIPT_SRC =
  process.env.NODE_ENV === "development"
    ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
    : "script-src 'self' 'unsafe-inline'";

// Checkout is a server-side PayPal Orders v2 flow (src/lib/paypal.ts) that redirects
// the browser to PayPal's own approve URL -- no PayPal SDK, script, or iframe is ever
// embedded on our pages, so no payment-processor domain needs a CSP allowance here.
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  SCRIPT_SRC,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://images.unsplash.com https://*.supabase.co https://*.tile.openstreetmap.org https://unpkg.com",
  "font-src 'self' data:",
  "connect-src 'self' https://*.supabase.co",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
].join("; ");

// geolocation stays scoped to same-origin (the request wizard's "use my current
// location" button genuinely needs it) — everything else this app never touches.
const PERMISSIONS_POLICY = [
  "geolocation=(self)",
  "camera=()",
  "microphone=()",
  "payment=()",
  "usb=()",
  "magnetometer=()",
  "gyroscope=()",
].join(", ");

const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: CONTENT_SECURITY_POLICY },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Permissions-Policy", value: PERMISSIONS_POLICY },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  turbopack: {
    root: path.join(__dirname),
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "*.supabase.co" },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: SECURITY_HEADERS,
      },
    ];
  },
};

export default nextConfig;
