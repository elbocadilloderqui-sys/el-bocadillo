import { Suspense } from "react";
import { LoadingPage } from "@/components/admin/ui";
import { ReportsView } from "@/components/admin/views/reports";
import { requireAdmin } from "@/lib/admin/auth";
import { businessDay, isDay, isPeriod, periodRange, type Period } from "@/lib/admin/business-day";
import { getSeries, getSummary, getTopProducts } from "@/lib/admin/queries";

type Search = Promise<Record<string, string | string[] | undefined>>;

export default function ReportsPage({ searchParams }: { searchParams: Search }) {
  return (
    <Suspense fallback={<LoadingPage label="Cargando reportes" />}>
      <Reports searchParams={searchParams} />
    </Suspense>
  );
}

async function Reports({ searchParams }: { searchParams: Search }) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const today = businessDay(new Date());
  const period: Period = isPeriod(params.periodo) ? params.periodo : "mes";
  const ref = isDay(params.fecha) ? params.fecha : today;
  const { from, to } = periodRange(period, ref);
  const grain = period === "anio" ? "month" : "day";

  const [summary, series, top] = await Promise.all([
    getSummary(supabase, from, to),
    period === "dia" ? Promise.resolve([]) : getSeries(supabase, from, to, grain),
    getTopProducts(supabase, from, to, 100),
  ]);
  return (
    <ReportsView
      today={today}
      period={period}
      refDay={ref}
      from={from}
      to={to}
      grain={grain}
      summary={summary}
      series={series}
      top={top}
    />
  );
}
