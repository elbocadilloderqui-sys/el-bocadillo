"use client";

import { Check, RotateCcw, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { cancelOrder, confirmOrder, reopenOrder } from "@/app/admin/actions";
import { paymentLabel } from "@/lib/admin/format";
import type { DeliveryMode, PaymentMethod } from "@/lib/order/types";

type Props = {
  id: string;
  status: "pendiente" | "confirmado" | "cancelado";
  mode: DeliveryMode;
  payment: PaymentMethod;
};

const ghost =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold text-muted transition hover:bg-raised hover:text-text active:scale-[0.98] disabled:opacity-50";

function Submit({
  children,
  pendingLabel,
  className,
  formAction,
}: {
  children: ReactNode;
  pendingLabel: string;
  className: string;
  formAction?: (formData: FormData) => Promise<void>;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" formAction={formAction} disabled={pending} aria-busy={pending} className={className}>
      {pending ? pendingLabel : children}
    </button>
  );
}

/** Confirmar suma a la caja; todo se puede deshacer (spec 006, R6–R7). */
export function OrderActions({ id, status, mode, payment }: Props) {
  const [paidWith, setPaidWith] = useState<PaymentMethod>(payment);

  if (status !== "pendiente") {
    return (
      <form action={reopenOrder} className="flex justify-end">
        <input type="hidden" name="id" value={id} />
        <Submit className={ghost} pendingLabel="Volviendo…">
          <RotateCcw className="size-4" aria-hidden />
          {status === "confirmado" ? "Volver a por confirmar" : "Reabrir pedido"}
        </Submit>
      </form>
    );
  }

  const feeId = `fee-${id}`;
  return (
    <form action={confirmOrder} className="space-y-4">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="mode" value={mode} />
      <input type="hidden" name="paid_with" value={paidWith} />

      <div className="flex flex-wrap items-end gap-3">
        {mode === "delivery" ? (
          <div className="w-32">
            <label htmlFor={feeId} className="mb-1.5 block text-sm font-semibold">
              Envío
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-muted">$</span>
              <input
                id={feeId}
                name="delivery_fee"
                inputMode="numeric"
                autoComplete="off"
                placeholder="0"
                className="tabular h-11 w-full rounded-[10px] bg-raised pr-3 pl-8 font-semibold outline-none placeholder:text-muted/70 focus-visible:ring-2 focus-visible:ring-gold"
              />
            </div>
          </div>
        ) : null}

        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold">Pagó con</legend>
          <div className="inline-flex rounded-full bg-raised p-1">
            {(["efectivo", "transferencia"] as const).map((method) => (
              <button
                key={method}
                type="button"
                aria-pressed={paidWith === method}
                onClick={() => setPaidWith(method)}
                className={`min-h-9 rounded-full px-3 text-sm font-semibold transition ${
                  paidWith === method ? "bg-text text-ground" : "text-muted hover:text-text"
                }`}
              >
                {paymentLabel[method]}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="flex items-center gap-2">
        <Submit
          pendingLabel="Confirmando…"
          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-gold px-5 font-semibold text-on-gold transition hover:bg-gold-strong active:scale-[0.98] disabled:opacity-60 sm:flex-none"
        >
          <Check className="size-5" aria-hidden />
          Confirmar venta
        </Submit>
        <Submit formAction={cancelOrder} pendingLabel="Cancelando…" className={ghost}>
          <X className="size-4" aria-hidden />
          Cancelar
        </Submit>
      </div>
    </form>
  );
}
