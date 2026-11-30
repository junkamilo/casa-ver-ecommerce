"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";

import ErrorView from "@/components/ui/ErrorView";

export default function CheckoutError({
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
        title="Error en el checkout"
        description="No pudimos procesar tu orden. No se realizó ningún cobro. Revisa tu correo o intenta de nuevo."
        onRetry={reset}
        retryLabel="Intentar de nuevo"
        secondaryHref="/tienda"
        secondaryLabel="Seguir comprando"
      />
    </div>
  );
}
