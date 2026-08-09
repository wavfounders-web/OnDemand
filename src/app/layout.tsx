import type { Metadata } from "next";
import Image from "next/image";
import { Fraunces, Manrope } from "next/font/google";
import { AppSessionProvider } from "@/components/providers/session-provider";
import { AppThemeProvider } from "@/components/providers/theme-provider";
import { CookieNotice } from "@/components/shared/cookie-notice";
import "./globals.css";

const BACKDROP_PHOTO =
  "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=2400&auto=format&fit=crop";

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
      suppressHydrationWarning
      className={`${fraunces.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col text-ink">
        <AppThemeProvider>
          <div className="bg-app-artifact" aria-hidden="true">
            <Image
              src={BACKDROP_PHOTO}
              alt=""
              fill
              priority
              className="scale-105 object-cover opacity-[0.34] blur-[18px] dark:opacity-[0.4]"
            />
            <div className="bg-app-artifact-overlay" />
          </div>
          <div className="relative z-10 flex min-h-full flex-1 flex-col">
            <AppSessionProvider>{children}</AppSessionProvider>
          </div>
          <CookieNotice />
        </AppThemeProvider>
      </body>
    </html>
  );
}
