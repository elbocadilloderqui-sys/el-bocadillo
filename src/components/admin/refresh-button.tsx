"use client";

import { RotateCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

/** Vuelve a pedir los datos de la pantalla para ver pedidos nuevos (spec 006, R10). */
export function RefreshButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      onClick={() => startTransition(() => router.refresh())}
      disabled={pending}
      aria-busy={pending}
      aria-label="Actualizar pedidos"
      className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full px-3 text-sm font-semibold text-muted transition hover:bg-surface hover:text-text active:scale-95 disabled:text-text"
    >
      <RotateCw className={`size-4 ${pending ? "motion-safe:animate-spin" : ""}`} aria-hidden />
      <span className="hidden sm:inline">{pending ? "Actualizando…" : "Actualizar"}</span>
    </button>
  );
}
