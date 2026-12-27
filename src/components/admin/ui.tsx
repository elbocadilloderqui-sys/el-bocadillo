import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

/** Título de pantalla: Gloock como los títulos de paso del pedido. */
export function PageTitle({ title, detail, action }: { title: string; detail?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
      <div className="min-w-0">
        <h1 className="font-display text-[2.4rem] leading-none text-balance first-letter:uppercase sm:text-5xl">{title}</h1>
        {detail ? <p className="mt-2 text-sm text-muted">{detail}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-3">
      <h2 className="font-display text-2xl leading-tight">{children}</h2>
      {action}
    </div>
  );
}

const chip =
  "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold transition active:scale-[0.98]";

/** Chip de filtro que navega (como las chips de categoría del menú). */
export function ChipLink({ href, active, children }: { href: string; active: boolean; children: ReactNode }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "page" : undefined}
      className={`${chip} ${active ? "bg-gold text-on-gold" : "bg-surface text-muted hover:bg-raised hover:text-text"}`}
    >
      {children}
    </Link>
  );
}

export function ChipRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <nav aria-label={label} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0">
      {children}
    </nav>
  );
}

/** ‹ período › con navegación por links. */
export function PeriodNav({ label, prev, next, today }: { label: string; prev: string; next: string | null; today: string | null }) {
  const arrow =
    "grid size-11 shrink-0 place-items-center rounded-full bg-surface text-text transition hover:bg-raised active:scale-95";
  return (
    <div className="flex items-center gap-2">
      <Link href={prev} scroll={false} className={arrow} aria-label="Anterior">
        <ChevronLeft className="size-5" aria-hidden />
      </Link>
      <p className="min-w-0 flex-1 truncate text-center font-semibold first-letter:uppercase" aria-live="polite">
        {label}
      </p>
      {next ? (
        <Link href={next} scroll={false} className={arrow} aria-label="Siguiente">
          <ChevronRight className="size-5" aria-hidden />
        </Link>
      ) : (
        <span className={`${arrow} pointer-events-none opacity-35`} aria-hidden>
          <ChevronRight className="size-5" />
        </span>
      )}
      {today ? (
        <Link
          href={today}
          scroll={false}
          className="inline-flex min-h-11 items-center rounded-full bg-raised px-4 text-sm font-semibold transition hover:bg-edge"
        >
          Hoy
        </Link>
      ) : null}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-[16px] bg-surface px-5 py-8 text-center">
      <p className="font-semibold">{title}</p>
      {children ? <p className="mx-auto mt-1 max-w-[38ch] text-sm text-muted">{children}</p> : null}
    </div>
  );
}

/** Bloque de carga con la forma del contenido. */
export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`rounded-[16px] bg-surface motion-safe:animate-pulse ${className}`} />;
}

export function LoadingPage({ label }: { label: string }) {
  return (
    <div role="status" aria-label={label} className="space-y-4">
      <Skeleton className="h-12 w-2/3" />
      <Skeleton className="h-40" />
      <Skeleton className="h-28" />
      <Skeleton className="h-28" />
    </div>
  );
}
