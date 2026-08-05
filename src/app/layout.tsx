import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { AppSessionProvider } from "@/components/providers/session-provider";
import { CookieNotice } from "@/components/shared/cookie-notice";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  axes: ["opsz", "SOFT", "WONK"],
});

const manrope = Manrope({
  variable: "--font-body",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "OnDemand — Trusted trades, on demand",
  description:
    "Book verified plumbers, electricians, masons, and more across Kingston & St. Andrew.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-neutral-50 text-neutral-900">
        <AppSessionProvider>{children}</AppSessionProvider>
        <CookieNotice />
      </body>
    </html>
  );
}
