import { Search } from "lucide-react";
import { EmptyState, PageTitle } from "../ui";
import { WhatsAppIcon } from "../../icons";
import { businessDay, formatDayShort } from "@/lib/admin/business-day";
import { whatsappLink } from "@/lib/admin/format";
import type { Lead } from "@/lib/admin/queries";
import { formatMoney } from "@/lib/order/pricing";

/** Clientes y leads por teléfono. */
export function CustomersView({ q, leads }: { q: string; leads: Lead[] }) {
  return (
    <>
      <PageTitle
        title="Clientes"
        detail="Todos los que mandaron un pedido con teléfono, lo hayas concretado o no."
      />

      <form role="search" className="relative mb-6 max-w-md">
        <label htmlFor="q" className="sr-only">
          Buscar por nombre o teléfono
        </label>
        <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted" aria-hidden />
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Buscar por nombre o teléfono"
          className="h-12 w-full rounded-full bg-surface pr-4 pl-11 outline-none placeholder:text-muted focus-visible:ring-2 focus-visible:ring-gold"
        />
      </form>

      {leads.length ? (
        <ul className="divide-y divide-edge">
          {leads.map((lead) => {
            const wa = whatsappLink(lead.phone);
            const lastDay = formatDayShort(businessDay(new Date(lead.last_order_at)));
            const neverClosed = lead.confirmed_count === 0;
            return (
              <li key={lead.id} className="flex items-center gap-3 py-4">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{lead.name || "Sin nombre"}</p>
                  <p className="tabular text-sm text-muted">
                    {lead.phone} · último pedido {lastDay}
                  </p>
                  <p className="tabular mt-1 text-sm">
                    {lead.orders_count} {lead.orders_count === 1 ? "pedido" : "pedidos"} · {lead.confirmed_count} concretados
                    {neverClosed ? <span className="text-gold"> · nunca concretó</span> : null}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="tabular font-semibold">{formatMoney(lead.total_spent)}</p>
                  <p className="text-xs text-muted">gastado</p>
                </div>
                {wa ? (
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener"
                    aria-label={`Escribirle a ${lead.name || lead.phone} por WhatsApp`}
                    className="grid size-11 shrink-0 place-items-center rounded-full bg-raised transition hover:bg-edge active:scale-95"
                  >
                    <WhatsAppIcon className="size-5" />
                  </a>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState title={q ? "Nadie coincide con la búsqueda" : "Todavía no hay clientes"}>
          {q ? "Probá con otra parte del nombre o del teléfono." : "Cada pedido que llega con teléfono suma a esta lista."}
        </EmptyState>
      )}
    </>
  );
}
