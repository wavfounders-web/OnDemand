"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";
interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * Last-resort boundary: catches errors in the root layout itself, so it can't
 * assume the app's theme system, fonts, or global CSS loaded correctly — it
 * renders its own minimal <html>/<body> with plain, dependency-free styles.
 */
export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error("[OnDemand] Global error", error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          display: "flex",
          minHeight: "100vh",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
          textAlign: "center",
          fontFamily: "system-ui, -apple-system, sans-serif",
          backgroundColor: "#fbfaf7",
          color: "#10241f",
        }}
      >
        <h1 style={{ fontSize: "20px", fontWeight: 600, margin: 0 }}>Something went wrong</h1>
        <p style={{ marginTop: "8px", maxWidth: "360px", fontSize: "14px", color: "#6b7570" }}>
          We hit a snag loading the app. Please refresh the page.
        </p>
        {error.digest ? (
          <p style={{ marginTop: "12px", fontFamily: "monospace", fontSize: "12px", color: "#6b7570" }}>
            Reference: {error.digest}
          </p>
        ) : null}
        <Button variant="unstyled" size="unstyled"
          type="button"
          onClick={reset}
          style={{
            marginTop: "24px",
            borderRadius: "8px",
            backgroundColor: "#10241f",
            color: "#ffffff",
            padding: "10px 20px",
            fontSize: "14px",
            fontWeight: 500,
            border: "none",
            cursor: "pointer",
          }}
        >
          Try again
        </Button>
      </body>
    </html>
  );
}
