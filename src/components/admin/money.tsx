"use client";

import { createContext, use, useState, type ReactNode } from "react";
import { formatMoney } from "@/lib/order/pricing";

/**
 * Caja con envío / sin envío (spec 006, R5). El switch vive en la tarjeta de
 * caja y el gráfico de al lado lo sigue.
 */
type Mode = "con" | "sin";
const ModeContext = createContext<[Mode, (mode: Mode) => void]>(["con", () => {}]);

export function MoneyProvider({ children }: { children: ReactNode }) {
  const state = useState<Mode>("con");
  return <ModeContext value={state}>{children}</ModeContext>;
}

export function MoneySwitch() {
  const [mode, setMode] = use(ModeContext);
  const options: { id: Mode; label: string }[] = [
    { id: "con", label: "Con envío" },
    { id: "sin", label: "Sin envío" },
  ];
  return (
    <div role="group" aria-label="Mostrar la caja" className="inline-flex shrink-0 rounded-full bg-raised p-1">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={mode === option.id}
          onClick={() => setMode(option.id)}
          className={`min-h-9 rounded-full px-3 text-sm font-semibold transition ${
            mode === option.id ? "bg-gold text-on-gold" : "text-muted hover:text-text"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function CashFigure({ withDelivery, withoutDelivery }: { withDelivery: number; withoutDelivery: number }) {
  const [mode] = use(ModeContext);
  const value = mode === "con" ? withDelivery : withoutDelivery;
  return (
    <p className="tabular text-[2.75rem] leading-none font-semibold tracking-[-0.02em] text-gold sm:text-6xl" aria-live="polite">
      {formatMoney(value)}
    </p>
  );
}

export type BarPoint = { key: string; label: string; title: string; withDelivery: number; withoutDelivery: number };

/** Barras de ventas. Sin librería: dos gráficos no la justifican (spec 006). */
export function SalesBars({ points, highlight, caption }: { points: BarPoint[]; highlight?: string; caption: string }) {
  const [mode] = use(ModeContext);
  const value = (p: BarPoint) => (mode === "con" ? p.withDelivery : p.withoutDelivery);
  const max = Math.max(0, ...points.map(value));
  // Etiqueta cada tanto para que no se pisen; la última siempre.
  const every = Math.max(1, Math.ceil(points.length / 7));
  const showLabel = (i: number) => i === points.length - 1 || (i % every === 0 && points.length - 1 - i >= every / 2);

  return (
    <figure>
      <div className="flex h-40 items-end gap-[3px]" aria-hidden>
        {points.map((p) => {
          const v = value(p);
          return (
            <div key={p.key} className="flex h-full flex-1 flex-col justify-end" title={`${p.title}: ${formatMoney(v)}`}>
              <div
                className={`rounded-t-[3px] transition-[height] duration-300 ${p.key === highlight ? "bg-gold" : "bg-gold/40"}`}
                style={{ height: max ? `${(v / max) * 100}%` : "0%", minHeight: v > 0 ? 3 : 0 }}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex h-4 gap-[3px] text-[11px] text-muted" aria-hidden>
        {points.map((p, i) => (
          <span key={p.key} className="relative flex-1">
            {showLabel(i) ? (
              <span className="tabular absolute left-1/2 -translate-x-1/2 whitespace-nowrap">{p.label}</span>
            ) : null}
          </span>
        ))}
      </div>
      <figcaption className="mt-3 text-sm text-muted">
        {caption} · máximo {formatMoney(max)}
      </figcaption>
      <table className="sr-only">
        <caption>{caption}</caption>
        <tbody>
          {points.map((p) => (
            <tr key={p.key}>
              <th scope="row">{p.title}</th>
              <td>{formatMoney(value(p))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
