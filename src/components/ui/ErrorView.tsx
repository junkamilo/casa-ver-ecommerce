"use client";

import Link from "next/link";
import { ArrowLeft, Leaf, RefreshCw, Search } from "lucide-react";

export interface ErrorViewProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
  /** Enlace secundario (tienda u otra ruta). */
  secondaryHref?: string;
  secondaryLabel?: string;
}

/**
 * Pantalla de error de la tienda: misma piel que el 404 (marca, tipografía y CTAs).
 */
export default function ErrorView({
  title = "Algo salió mal",
  description = "Ocurrió un error inesperado. Por favor intenta de nuevo.",
  onRetry,
  retryLabel = "Reintentar",
  secondaryHref = "/tienda",
  secondaryLabel = "Ver productos",
}: ErrorViewProps) {
  return (
    <main className="relative flex w-full flex-1 flex-col items-center justify-center overflow-hidden bg-[#FAFAFA] px-4 py-24 selection:bg-[color:var(--theme-accent)]/20 sm:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage: "radial-gradient(var(--theme-primary, #154734) 1px, transparent 1px)",
          backgroundSize: "36px 36px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-[color:var(--theme-primary)]/[0.06] blur-3xl"
      />

      <div className="relative z-10 mx-auto flex max-w-md flex-col items-center gap-8 text-center">
        <div className="relative">
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[color:var(--theme-primary)]/6">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[color:var(--theme-primary)]/10">
              <Leaf className="h-8 w-8 text-[color:var(--theme-primary)]" strokeWidth={1.5} />
            </div>
          </div>
          <div className="absolute -top-1 -right-1 h-6 w-6 rounded-full border-2 border-[color:var(--theme-accent)]/40 bg-white" />
          <div className="absolute -bottom-1 -left-1 h-4 w-4 rounded-full bg-[color:var(--theme-accent)]/20" />
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-[11px] font-black tracking-[0.35em] text-[color:var(--theme-accent)] uppercase">
            Casa Verde
          </p>
          <h1
            className="text-2xl leading-tight font-light tracking-tight text-[color:var(--theme-primary)] uppercase sm:text-3xl"
            style={{ fontFamily: "var(--theme-font-display, Georgia, serif)" }}
          >
            {title}
          </h1>
          <p className="text-sm leading-relaxed font-light text-gray-500 sm:text-base">{description}</p>
        </div>

        <div className="flex w-full max-w-xs items-center gap-3">
          <div className="h-px flex-1 bg-[color:var(--theme-accent)]/30" />
          <div className="h-1.5 w-1.5 rounded-full bg-[color:var(--theme-accent)]/60" />
          <div className="h-px flex-1 bg-[color:var(--theme-accent)]/30" />
        </div>

        <div className="flex w-full flex-col gap-3 sm:max-w-sm sm:flex-row">
          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[color:var(--theme-primary)] px-5 text-xs font-black tracking-widest text-[color:var(--theme-primary-fg)] uppercase transition-all duration-300 hover:bg-[color:var(--theme-primary)]/90 hover:shadow-[0_8px_25px_-8px_rgba(21,71,52,0.5)] active:scale-95 sm:h-11 sm:flex-1 sm:tracking-[0.15em]"
            >
              <RefreshCw className="h-3.5 w-3.5 shrink-0" />
              {retryLabel}
            </button>
          ) : null}
          <Link
            href={secondaryHref}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full border border-[color:var(--theme-accent)]/40 px-5 text-xs font-black tracking-widest text-[color:var(--theme-primary)] uppercase transition-all duration-300 hover:border-[color:var(--theme-accent)] hover:bg-[color:var(--theme-accent)]/5 active:scale-95 sm:h-11 sm:flex-1 sm:tracking-[0.15em]"
          >
            <Search className="h-3.5 w-3.5 shrink-0" />
            {secondaryLabel}
          </Link>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-gray-400 uppercase transition-colors hover:text-[color:var(--theme-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver al inicio
        </Link>
      </div>
    </main>
  );
}
