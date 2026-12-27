import { Suspense } from "react";
import { LoadingPage } from "@/components/admin/ui";
import { DashboardView } from "@/components/admin/views/dashboard";
import { requireAdmin } from "@/lib/admin/auth";
import { addDays, businessDay } from "@/lib/admin/business-day";
import { getSeries, getSummary, getTopProducts, listOrders } from "@/lib/admin/queries";

export default function DashboardPage() {
  return (
    <Suspense fallback={<LoadingPage label="Cargando la caja de hoy" />}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  const { supabase } = await requireAdmin();
  const today = businessDay(new Date());
  const [summary, series, top, pending] = await Promise.all([
    getSummary(supabase, today, today),
    getSeries(supabase, addDays(today, -13), today, "day"),
    getTopProducts(supabase, addDays(today, -29), today, 5),
    listOrders(supabase, { status: "pendiente", limit: 30 }),
  ]);
  return <DashboardView today={today} summary={summary} series={series} top={top} pending={pending} />;
}
