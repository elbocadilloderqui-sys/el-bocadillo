import "server-only";
import type { DeliveryMode, PaymentMethod } from "@/lib/order/types";
import type { AdminSupabase } from "./auth";
import type { Day } from "./business-day";
import type { OrderStatus } from "./format";

/** Lecturas del backoffice. Todas corren con la sesión del admin (RLS). */

export type Summary = {
  confirmed_count: number;
  pending_count: number;
  cancelled_count: number;
  subtotal_sum: number;
  delivery_sum: number;
  total_sum: number;
  avg_ticket: number;
};

export type SeriesPoint = { bucket: Day; orders_count: number; subtotal_sum: number; total_sum: number };
export type TopProduct = { product_id: string; product_name: string; category_id: string; qty: number; revenue: number };

export type OrderRow = {
  id: string;
  number: number;
  code: string;
  status: OrderStatus;
  mode: DeliveryMode;
  customer_name: string;
  customer_phone: string | null;
  street: string | null;
  between_streets: string | null;
  address_reference: string | null;
  payment_method: PaymentMethod;
  cash_amount: number | null;
  paid_with: PaymentMethod | null;
  notes: string | null;
  subtotal: number;
  delivery_fee: number | null;
  total: number;
  ticket_text: string;
  business_day: Day;
  created_at: string;
};

export type Lead = {
  id: string;
  phone: string;
  name: string | null;
  last_address: string | null;
  first_order_at: string;
  last_order_at: string;
  orders_count: number;
  confirmed_count: number;
  pending_count: number;
  total_spent: number;
};

const emptySummary: Summary = {
  confirmed_count: 0,
  pending_count: 0,
  cancelled_count: 0,
  subtotal_sum: 0,
  delivery_sum: 0,
  total_sum: 0,
  avg_ticket: 0,
};

const ORDER_COLUMNS =
  "id, number, code, status, mode, customer_name, customer_phone, street, between_streets, address_reference, payment_method, cash_amount, paid_with, notes, subtotal, delivery_fee, total, ticket_text, business_day, created_at";

/** Postgres devuelve bigint como número o texto según el driver: normalizamos. */
function num(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function fail(what: string, message: string): never {
  throw new Error(`No se pudo leer ${what}: ${message}`);
}

export async function getSummary(db: AdminSupabase, from: Day, to: Day): Promise<Summary> {
  const { data, error } = await db.rpc("sales_summary", { p_from: from, p_to: to });
  if (error) fail("el resumen", error.message);
  const row = (Array.isArray(data) ? data[0] : data) as Record<string, unknown> | undefined;
  if (!row) return emptySummary;
  return {
    confirmed_count: num(row.confirmed_count),
    pending_count: num(row.pending_count),
    cancelled_count: num(row.cancelled_count),
    subtotal_sum: num(row.subtotal_sum),
    delivery_sum: num(row.delivery_sum),
    total_sum: num(row.total_sum),
    avg_ticket: num(row.avg_ticket),
  };
}

export async function getSeries(db: AdminSupabase, from: Day, to: Day, grain: "day" | "month"): Promise<SeriesPoint[]> {
  const { data, error } = await db.rpc("sales_series", { p_from: from, p_to: to, p_grain: grain });
  if (error) fail("la serie de ventas", error.message);
  return ((data ?? []) as Record<string, unknown>[]).map((row) => ({
    bucket: String(row.bucket).slice(0, 10),
    orders_count: num(row.orders_count),
    subtotal_sum: num(row.subtotal_sum),
    total_sum: num(row.total_sum),
  }));
}

export async function getTopProducts(db: AdminSupabase, from: Day, to: Day, limit: number): Promise<TopProduct[]> {
  const { data, error } = await db.rpc("top_products", { p_from: from, p_to: to, p_limit: limit });
  if (error) fail("los más vendidos", error.message);
  return ((data ?? []) as Record<string, unknown>[]).map((row) => ({
    product_id: String(row.product_id),
    product_name: String(row.product_name),
    category_id: String(row.category_id),
    qty: num(row.qty),
    revenue: num(row.revenue),
  }));
}

function toOrder(row: Record<string, unknown>): OrderRow {
  return {
    ...(row as unknown as OrderRow),
    number: num(row.number),
    subtotal: num(row.subtotal),
    total: num(row.total),
    delivery_fee: row.delivery_fee === null ? null : num(row.delivery_fee),
    cash_amount: row.cash_amount === null ? null : num(row.cash_amount),
  };
}

export async function listOrders(
  db: AdminSupabase,
  filter: { day?: Day; status?: OrderStatus; limit?: number },
): Promise<OrderRow[]> {
  let query = db.from("orders").select(ORDER_COLUMNS).order("created_at", { ascending: false }).limit(filter.limit ?? 200);
  if (filter.day) query = query.eq("business_day", filter.day);
  if (filter.status) query = query.eq("status", filter.status);
  const { data, error } = await query;
  if (error) fail("los pedidos", error.message);
  return ((data ?? []) as Record<string, unknown>[]).map(toOrder);
}

export async function listLeads(db: AdminSupabase, search: string): Promise<Lead[]> {
  let query = db.from("customer_leads").select("*").order("last_order_at", { ascending: false }).limit(300);
  // Sin comas ni paréntesis: son sintaxis del filtro de PostgREST.
  const term = search.replace(/[^\p{L}\p{N} ]/gu, "").trim();
  if (term) query = query.or(`name.ilike.%${term}%,phone.ilike.%${term}%`);
  const { data, error } = await query;
  if (error) fail("los clientes", error.message);
  return ((data ?? []) as Record<string, unknown>[]).map((row) => ({
    ...(row as unknown as Lead),
    orders_count: num(row.orders_count),
    confirmed_count: num(row.confirmed_count),
    pending_count: num(row.pending_count),
    total_spent: num(row.total_spent),
  }));
}
