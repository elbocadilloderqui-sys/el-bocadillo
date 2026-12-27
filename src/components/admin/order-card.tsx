import { MapPin, Phone } from "lucide-react";
import { formatTime } from "@/lib/admin/business-day";
import { modeLabel, paymentLabel, statusLabel, whatsappLink, type OrderStatus } from "@/lib/admin/format";
import type { OrderRow } from "@/lib/admin/queries";
import { formatMoney } from "@/lib/order/pricing";
import { WhatsAppIcon } from "../icons";
import { OrderActions } from "./order-actions";
import { PaperTicket } from "./paper-ticket";

const dot: Record<OrderStatus, string> = {
  pendiente: "bg-gold",
  confirmado: "bg-open",
  cancelado: "bg-danger",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted">
      <span className={`size-2 rounded-full ${dot[status]}`} aria-hidden />
      {statusLabel[status]}
    </span>
  );
}

/** Un pedido como lo ve el que atiende: quién, qué, cuánto y qué hacer. */
export function OrderCard({ order, showDay }: { order: OrderRow; showDay?: string }) {
  const wa = whatsappLink(order.customer_phone);
  const address = [order.street, order.between_streets && `entre ${order.between_streets}`, order.address_reference]
    .filter(Boolean)
    .join(" · ");
  const payment =
    order.status === "confirmado" && order.paid_with
      ? `Pagó con ${paymentLabel[order.paid_with].toLowerCase()}`
      : order.payment_method === "efectivo" && order.cash_amount
        ? `Efectivo, abona con ${formatMoney(order.cash_amount)}`
        : paymentLabel[order.payment_method];

  return (
    <article className={`rounded-[16px] bg-surface p-4 sm:p-5 ${order.status === "cancelado" ? "opacity-70" : ""}`}>
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="tabular text-sm text-muted">
            <span className="font-semibold text-text">{order.code}</span> · {showDay ? `${showDay} ` : ""}
            {formatTime(order.created_at)} · #{order.number}
          </p>
          <h3 className="mt-1 truncate text-lg font-semibold">{order.customer_name}</h3>
          <p className="text-sm text-muted">
            {modeLabel[order.mode]} · {payment}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className={`tabular text-lg font-semibold ${order.status === "cancelado" ? "text-muted line-through" : "text-gold"}`}>
            {formatMoney(order.total)}
          </p>
          {order.delivery_fee ? (
            <p className="tabular text-xs text-muted">incluye envío {formatMoney(order.delivery_fee)}</p>
          ) : order.mode === "delivery" && order.status === "pendiente" ? (
            <p className="text-xs text-muted">+ envío</p>
          ) : null}
          <div className="mt-1">
            <StatusBadge status={order.status} />
          </div>
        </div>
      </header>

      {address || wa ? (
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          {address ? (
            <p className="flex min-w-0 items-start gap-1.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />
              <span className="min-w-0 break-words">{address}</span>
            </p>
          ) : null}
          {wa ? (
            <a
              href={wa}
              target="_blank"
              rel="noopener"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-muted transition hover:text-text"
            >
              <WhatsAppIcon className="size-4" />
              <span className="tabular">{order.customer_phone}</span>
            </a>
          ) : order.customer_phone ? (
            <p className="flex items-center gap-1.5 text-muted">
              <Phone className="size-4" aria-hidden />
              {order.customer_phone}
            </p>
          ) : null}
        </div>
      ) : null}

      <details className="group mt-1">
        <summary className="inline-flex min-h-11 cursor-pointer list-none items-center rounded-full text-sm font-semibold text-muted transition hover:text-text [&::-webkit-details-marker]:hidden">
          <span className="group-open:hidden">Ver comanda</span>
          <span className="hidden group-open:inline">Ocultar comanda</span>
        </summary>
        <div className="mx-auto mt-2 max-w-sm">
          <PaperTicket text={order.ticket_text} />
        </div>
      </details>

      <div className="mt-2">
        <OrderActions id={order.id} status={order.status} mode={order.mode} payment={order.payment_method} />
      </div>
    </article>
  );
}
