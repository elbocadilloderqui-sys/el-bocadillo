"use client";

import { RotateCcw } from "lucide-react";

export default function AdminError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="mx-auto max-w-md rounded-[16px] bg-surface p-6">
      <h1 className="font-display text-2xl">No se pudo cargar</h1>
      <p className="mt-2 text-sm text-muted">
        {error.message || "Hubo un problema con la base de datos."} Revisá la conexión y probá de nuevo.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-gold px-5 font-semibold text-on-gold transition hover:bg-gold-strong active:scale-[0.98]"
      >
        <RotateCcw className="size-4" aria-hidden />
        Reintentar
      </button>
    </div>
  );
}
