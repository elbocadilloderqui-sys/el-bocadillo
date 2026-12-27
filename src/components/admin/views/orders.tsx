import { OrderCard } from "../order-card";
import { ChipLink, ChipRow, EmptyState, PageTitle, PeriodNav } from "../ui";
import { addDays, formatDayLong, type Day } from "@/lib/admin/business-day";
import type { OrderStatus } from "@/lib/admin/format";
import type { OrderRow, Summary } from "@/lib/admin/queries";
import { formatMoney } from "@/lib/order/pricing";

export const filters: { id: OrderStatus | "todos"; label: string }[] = [
  { id: "todos", label: "Todos" },
  { id: "pendiente", label: "Por confirmar" },
  { id: "confirmado", label: "Confirmados" },
  { id: "cancelado", label: "Cancelados" },
];

export type OrdersData = { today: Day; day: Day; status: OrderStatus | "todos"; orders: OrderRow[]; summary: Summary };

/** Pedidos de un día comercial, filtrables por estado. */
export function OrdersView({ today, day, status, orders, summary }: OrdersData) {
  const href = (patch: { dia?: string; estado?: string }) => {
    const next = new URLSearchParams();
    const d = patch.dia ?? day;
    const s = patch.estado ?? status;
    if (d !== today) next.set("dia", d);
    if (s !== "todos") next.set("estado", s);
    const query = next.toString();
    return query ? `/admin/pedidos?${query}` : "/admin/pedidos";
  };

  const counts: Record<string, number> = {
    todos: summary.confirmed_count + summary.pending_count + summary.cancelled_count,
    pendiente: summary.pending_count,
    confirmado: summary.confirmed_count,
    cancelado: summary.cancelled_count,
  };

  return (
    <>
      <PageTitle
        title="Pedidos"
        detail={
          <>
            Caja del día: <span className="tabular font-semibold text-text">{formatMoney(summary.total_sum)}</span> con envío ·{" "}
            <span className="tabular font-semibold text-text">{formatMoney(summary.subtotal_sum)}</span> sin envío
          </>
        }
      />

      <div className="space-y-4">
        <PeriodNav
          label={formatDayLong(day)}
          prev={href({ dia: addDays(day, -1) })}
          next={day < today ? href({ dia: addDays(day, 1) }) : null}
          today={day !== today ? href({ dia: today }) : null}
        />
        <ChipRow label="Filtrar por estado">
          {filters.map((f) => (
            <ChipLink key={f.id} href={href({ estado: f.id })} active={status === f.id}>
              {f.label}
              <span className="tabular opacity-70">{counts[f.id]}</span>
            </ChipLink>
          ))}
        </ChipRow>
      </div>

      <div className="mt-6 grid gap-3 lg:grid-cols-2">
        {orders.length ? (
          orders.map((order) => <OrderCard key={order.id} order={order} />)
        ) : (
          <div className="lg:col-span-2">
            <EmptyState title={status === "todos" ? "Sin pedidos este día" : "No hay pedidos con este estado"}>
              {day === today
                ? "Los pedidos que se mandan por WhatsApp desde la página aparecen acá al instante."
                : "Probá con otro día o con otro filtro."}
            </EmptyState>
          </div>
        )}
      </div>
    </>
  );
}
