import { buildTicket, ticketToText } from "./message";
import { lineTotal, MAX_QTY, parseMoney, subtotal, unitPrice } from "./pricing";
import type { CartLine, Checkout, DeliveryMode, PaymentMethod, Product } from "./types";

/**
 * Pedido listo para guardar (spec 006). Se arma en el servidor a partir de lo
 * que manda el navegador, pero con los precios y nombres del menú: el
 * navegador solo dice qué se pidió, nunca cuánto cuesta.
 * Las claves coinciden con lo que lee public.create_order.
 */
export type OrderItemRecord = {
  product_id: string;
  product_name: string;
  category_id: string;
  variant_id: string | null;
  variant_label: string | null;
  qty: number;
  unit_price: number;
  line_total: number;
  extras: { id: string; label: string; price: number }[];
  removed: string[];
  note: string | null;
};

export type OrderRecord = {
  client_ref: string;
  code: string;
  mode: DeliveryMode;
  customer_name: string;
  customer_phone: string | null;
  street: string | null;
  between_streets: string | null;
  address_reference: string | null;
  payment_method: PaymentMethod;
  cash_amount: number | null;
  notes: string | null;
  subtotal: number;
  ticket_text: string;
  items: OrderItemRecord[];
};

export type RecordResult = { ok: true; record: OrderRecord } | { ok: false; error: string };

export type OrderPayload = {
  clientRef: string;
  code: string;
  lines: CartLine[];
  checkout: Checkout;
};

const MAX_LINES = 60;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CODE = /^B-\d{4}$/;
const modes: DeliveryMode[] = ["retiro", "delivery", "local"];
const payments: PaymentMethod[] = ["efectivo", "transferencia"];

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
}

/** Solo dígitos; vacío si no parece un teléfono. */
export function normalizePhone(value: string): string {
  const digits = value.replace(/\D/g, "");
  return digits.length >= 6 && digits.length <= 20 ? digits : "";
}

function cleanLine(raw: unknown, getProduct: (id: string) => Product | undefined): CartLine | null {
  if (!isObject(raw)) return null;
  const product = typeof raw.productId === "string" ? getProduct(raw.productId) : undefined;
  if (!product || product.available === false) return null;

  const qty = typeof raw.qty === "number" && Number.isInteger(raw.qty) ? raw.qty : 0;
  if (qty < 1 || qty > MAX_QTY) return null;

  let variantId: string | undefined;
  if (product.variants?.length) {
    const wanted = typeof raw.variantId === "string" ? raw.variantId : undefined;
    const variant = product.variants.find((v) => v.id === wanted);
    if (!variant) return null;
    variantId = variant.id;
  }

  const extraIds = [...new Set(strings(raw.extraIds))].filter((id) => product.extras?.some((e) => e.id === id));
  const removed = [...new Set(strings(raw.removed))].filter((name) => product.removable?.includes(name));

  return {
    key: typeof raw.key === "string" ? raw.key.slice(0, 300) : product.id,
    productId: product.id,
    variantId,
    extraIds,
    removed,
    note: text(raw.note, 200),
    qty,
  };
}

function cleanCheckout(raw: unknown): Checkout | null {
  if (!isObject(raw)) return null;
  const mode = modes.find((m) => m === raw.mode);
  const payment = payments.find((p) => p === raw.payment);
  if (!mode || !payment) return null;
  const isDelivery = mode === "delivery";
  return {
    name: text(raw.name, 60),
    phone: text(raw.phone, 30),
    mode,
    street: isDelivery ? text(raw.street, 160) : "",
    between: isDelivery ? text(raw.between, 160) : "",
    reference: isDelivery ? text(raw.reference, 200) : "",
    payment,
    cashAmount: payment === "efectivo" ? text(raw.cashAmount, 20) : "",
    notes: text(raw.notes, 500),
  };
}

/** Valida lo que manda el navegador y arma el pedido con los datos del menú. */
export function buildOrderRecord(input: unknown, getProduct: (id: string) => Product | undefined): RecordResult {
  if (!isObject(input)) return { ok: false, error: "Pedido inválido." };
  if (typeof input.clientRef !== "string" || !UUID.test(input.clientRef)) return { ok: false, error: "Falta la referencia." };
  if (typeof input.code !== "string" || !CODE.test(input.code)) return { ok: false, error: "Código de comanda inválido." };
  if (!Array.isArray(input.lines) || input.lines.length === 0 || input.lines.length > MAX_LINES) {
    return { ok: false, error: "El pedido no tiene productos." };
  }

  const checkout = cleanCheckout(input.checkout);
  if (!checkout) return { ok: false, error: "Faltan los datos de entrega o pago." };
  if (checkout.name.length < 2) return { ok: false, error: "Falta el nombre." };
  if (checkout.mode === "delivery" && !checkout.street) return { ok: false, error: "Falta la dirección." };

  const lines = input.lines.map((line) => cleanLine(line, getProduct));
  if (lines.some((line) => line === null)) return { ok: false, error: "Hay productos que no existen en el menú." };
  const valid = lines as CartLine[];

  const ticket_text = ticketToText(buildTicket({ orderId: input.code, lines: valid, checkout, getProduct }));

  const items: OrderItemRecord[] = valid.map((line) => {
    const product = getProduct(line.productId) as Product;
    const variant = product.variants?.find((v) => v.id === line.variantId);
    return {
      product_id: product.id,
      product_name: product.name,
      category_id: product.categoryId,
      variant_id: variant?.id ?? null,
      variant_label: variant?.label ?? null,
      qty: line.qty,
      unit_price: unitPrice(product, line.variantId, line.extraIds),
      line_total: lineTotal(line, product),
      extras: (product.extras ?? [])
        .filter((e) => line.extraIds.includes(e.id))
        .map(({ id, label, price }) => ({ id, label, price })),
      removed: line.removed,
      note: line.note || null,
    };
  });

  return {
    ok: true,
    record: {
      client_ref: input.clientRef.toLowerCase(),
      code: input.code,
      mode: checkout.mode,
      customer_name: checkout.name,
      customer_phone: normalizePhone(checkout.phone) || null,
      street: checkout.street || null,
      between_streets: checkout.between || null,
      address_reference: checkout.reference || null,
      payment_method: checkout.payment,
      cash_amount: checkout.cashAmount ? parseMoney(checkout.cashAmount) : null,
      notes: checkout.notes || null,
      subtotal: subtotal(valid, getProduct),
      ticket_text,
      items,
    },
  };
}
