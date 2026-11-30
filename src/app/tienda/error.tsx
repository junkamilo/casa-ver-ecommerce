"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";

import ErrorView from "@/components/ui/ErrorView";

export default function TiendaError({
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
    <div className="flex min-h-[70vh] flex-col">
      <ErrorView
        title="No pudimos cargar el catálogo"
        description="Hubo un problema al obtener los productos. Reintenta en unos segundos."
        onRetry={reset}
      />
    </div>
  );
}
