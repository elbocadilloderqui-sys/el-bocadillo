import { CashFigure, MoneyProvider, MoneySwitch, SalesBars } from "../money";
import { TopProducts } from "../top-products";
import { ChipLink, ChipRow, PageTitle, PeriodNav, SectionTitle } from "../ui";
import {
  formatDayShort,
  formatMonthShort,
  formatPeriod,
  periods,
  shiftPeriod,
  type Day,
  type Period,
} from "@/lib/admin/business-day";
import type { SeriesPoint, Summary, TopProduct } from "@/lib/admin/queries";
import { formatMoney } from "@/lib/order/pricing";

/** Categoría del menú que agrupa combos y promos (src/data/menu.ts). */
const COMBOS = "promos";

export type ReportsData = {
  today: Day;
  period: Period;
  refDay: Day;
  from: Day;
  to: Day;
  grain: "day" | "month";
  summary: Summary;
  series: SeriesPoint[];
  top: TopProduct[];
};

/** Ventas por día, mes o año, con ranking de productos y combos. */
export function ReportsView({ today, period, refDay, from, to, grain, summary, series, top }: ReportsData) {
  const href = (p: Period, fecha: string) => {
    const next = new URLSearchParams({ periodo: p });
    if (fecha !== today) next.set("fecha", fecha);
    return `/admin/reportes?${next.toString()}`;
  };
  const nextRef = shiftPeriod(period, refDay, 1);
  const isCurrent = from <= today && today <= to;

  const points = series.map((p) => ({
    key: p.bucket,
    label: grain === "month" ? formatMonthShort(p.bucket) : String(Number(p.bucket.slice(8, 10))),
    title: grain === "month" ? formatPeriod("mes", p.bucket) : formatDayShort(p.bucket),
    withDelivery: p.total_sum,
    withoutDelivery: p.subtotal_sum,
  }));
  const highlight = grain === "month" ? `${today.slice(0, 7)}-01` : today;

  const products = top.filter((p) => p.category_id !== COMBOS).slice(0, 15);
  const combos = top.filter((p) => p.category_id === COMBOS).slice(0, 10);

  return (
    <MoneyProvider>
      <PageTitle title="Reportes" detail="Solo cuentan los pedidos confirmados. Cada día corta a las 05:00." />

      <div className="space-y-4">
        <ChipRow label="Período">
          {periods.map((p) => (
            <ChipLink key={p.id} href={href(p.id, refDay)} active={period === p.id}>
              {p.label}
            </ChipLink>
          ))}
        </ChipRow>
        <PeriodNav
          label={formatPeriod(period, refDay)}
          prev={href(period, shiftPeriod(period, refDay, -1))}
          next={nextRef <= today ? href(period, nextRef) : null}
          today={isCurrent ? null : href(period, today)}
        />
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-12">
        <div className="space-y-10">
          <section aria-labelledby="ventas" className="rounded-[22px] bg-surface p-5 sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 id="ventas" className="font-semibold">
                Ventas
              </h2>
              <MoneySwitch />
            </div>
            <CashFigure withDelivery={summary.total_sum} withoutDelivery={summary.subtotal_sum} />
            <dl className="mt-6 grid grid-cols-2 gap-x-3 gap-y-4 text-sm sm:grid-cols-4">
              <div>
                <dt className="text-muted">Confirmados</dt>
                <dd className="tabular mt-0.5 text-lg font-semibold">{summary.confirmed_count}</dd>
              </div>
              <div>
                <dt className="text-muted">Promedio</dt>
                <dd className="tabular mt-0.5 text-lg font-semibold">{formatMoney(summary.avg_ticket)}</dd>
              </div>
              <div>
                <dt className="text-muted">Envíos</dt>
                <dd className="tabular mt-0.5 text-lg font-semibold">{formatMoney(summary.delivery_sum)}</dd>
              </div>
              <div>
                <dt className="text-muted">Cancelados</dt>
                <dd className="tabular mt-0.5 text-lg font-semibold">{summary.cancelled_count}</dd>
              </div>
            </dl>
            {summary.pending_count ? (
              <p className="mt-5 rounded-[10px] bg-raised px-4 py-3 text-sm">
                Hay <span className="tabular font-semibold">{summary.pending_count}</span>{" "}
                {summary.pending_count === 1 ? "pedido sin confirmar" : "pedidos sin confirmar"} en este período: no suman a la caja.
              </p>
            ) : null}
          </section>

          {points.length ? (
            <section aria-labelledby="serie">
              <SectionTitle>
                <span id="serie">{grain === "month" ? "Por mes" : "Por día"}</span>
              </SectionTitle>
              <SalesBars
                points={points}
                highlight={highlight}
                caption={grain === "month" ? "Ventas confirmadas por mes" : "Ventas confirmadas por día"}
              />
            </section>
          ) : null}
        </div>

        <div className="space-y-10">
          <section aria-labelledby="productos">
            <SectionTitle>
              <span id="productos">Productos más vendidos</span>
            </SectionTitle>
            <TopProducts products={products} empty="Sin ventas confirmadas en este período." />
          </section>
          <section aria-labelledby="combos">
            <SectionTitle>
              <span id="combos">Combos y promos</span>
            </SectionTitle>
            <TopProducts products={combos} empty="Ningún combo vendido en este período." />
          </section>
          <p className="text-sm text-muted">
            Total del período sin envío: <span className="tabular font-semibold text-text">{formatMoney(summary.subtotal_sum)}</span>
          </p>
        </div>
      </div>
    </MoneyProvider>
  );
}
