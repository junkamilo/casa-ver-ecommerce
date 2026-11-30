"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";

import ErrorView from "@/components/ui/ErrorView";
import "./globals.css";

/**
 * Error de raíz: define html/body propios. Incluye globals para conservar
 * tokens de marca (--theme-*) aunque falle el layout.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="es">
      <body className="min-h-screen bg-[#FAFAFA] antialiased">
        <ErrorView onRetry={reset} />
      </body>
    </html>
  );
}
