import Link from "next/link";
import { CashFigure, MoneyProvider, MoneySwitch, SalesBars } from "../money";
import { OrderCard } from "../order-card";
import { TopProducts } from "../top-products";
import { EmptyState, PageTitle, SectionTitle } from "../ui";
import { formatDayLong, formatDayShort, type Day } from "@/lib/admin/business-day";
import type { OrderRow, SeriesPoint, Summary, TopProduct } from "@/lib/admin/queries";
import { formatMoney } from "@/lib/order/pricing";

export type DashboardData = { today: Day; summary: Summary; series: SeriesPoint[]; top: TopProduct[]; pending: OrderRow[] };

/** Inicio del backoffice: caja de hoy, pendientes, últimos días y más vendidos. */
export function DashboardView({ today, summary, series, top, pending }: DashboardData) {
  const points = series.map((p) => ({
    key: p.bucket,
    label: String(Number(p.bucket.slice(8, 10))),
    title: formatDayShort(p.bucket),
    withDelivery: p.total_sum,
    withoutDelivery: p.subtotal_sum,
  }));

  return (
    <MoneyProvider>
      <PageTitle title={formatDayLong(today)} detail="La caja del día corta a las 05:00." />

      {/* Mobile: caja, por confirmar, días y ranking. Desktop: por confirmar a la derecha. */}
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-x-12">
        <section aria-labelledby="caja" className="rounded-[22px] bg-surface p-5 sm:p-6 lg:col-start-1">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 id="caja" className="font-semibold">
              Caja de hoy
            </h2>
            <MoneySwitch />
          </div>
          <CashFigure withDelivery={summary.total_sum} withoutDelivery={summary.subtotal_sum} />
          <dl className="mt-6 grid grid-cols-3 gap-3 text-sm">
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
          </dl>
        </section>

        <section aria-labelledby="pendientes" className="lg:col-start-2 lg:row-span-3 lg:row-start-1">
          <SectionTitle
            action={
              pending.length ? (
                <span className="tabular rounded-full bg-gold px-2.5 py-0.5 text-sm font-semibold text-on-gold">
                  {pending.length}
                </span>
              ) : null
            }
          >
            <span id="pendientes">Por confirmar</span>
          </SectionTitle>
          {pending.length ? (
            <div className="space-y-3">
              {pending.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  showDay={order.business_day !== today ? formatDayShort(order.business_day) : undefined}
                />
              ))}
            </div>
          ) : (
            <EmptyState title="Nada esperando">
              Cuando un cliente mande su pedido por WhatsApp aparece acá para que lo confirmes.
            </EmptyState>
          )}
        </section>
        <section aria-labelledby="dias" className="lg:col-start-1">
          <SectionTitle
            action={
              <Link href="/admin/reportes" className="text-sm font-semibold text-muted hover:text-text">
                Reportes
              </Link>
            }
          >
            <span id="dias">Últimos 14 días</span>
          </SectionTitle>
          <SalesBars points={points} highlight={today} caption="Ventas confirmadas por día" />
        </section>

        <section aria-labelledby="top" className="lg:col-start-1">
          <SectionTitle>
            <span id="top">Más vendidos en 30 días</span>
          </SectionTitle>
          <TopProducts products={top} empty="Todavía no hay ventas confirmadas para armar el ranking." />
        </section>
      </div>
    </MoneyProvider>
  );
}
