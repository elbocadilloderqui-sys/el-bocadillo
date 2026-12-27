import { Suspense } from "react";
import { LoadingPage } from "@/components/admin/ui";
import { filters, OrdersView } from "@/components/admin/views/orders";
import { requireAdmin } from "@/lib/admin/auth";
import { businessDay, isDay } from "@/lib/admin/business-day";
import { getSummary, listOrders } from "@/lib/admin/queries";

type Search = Promise<Record<string, string | string[] | undefined>>;

export default function OrdersPage({ searchParams }: { searchParams: Search }) {
  return (
    <Suspense fallback={<LoadingPage label="Cargando pedidos" />}>
      <Orders searchParams={searchParams} />
    </Suspense>
  );
}

async function Orders({ searchParams }: { searchParams: Search }) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const today = businessDay(new Date());
  const day = isDay(params.dia) ? params.dia : today;
  const status = filters.find((f) => f.id === params.estado)?.id ?? "todos";

  const [orders, summary] = await Promise.all([
    listOrders(supabase, { day, status: status === "todos" ? undefined : status }),
    getSummary(supabase, day, day),
  ]);
  return <OrdersView today={today} day={day} status={status} orders={orders} summary={summary} />;
}
