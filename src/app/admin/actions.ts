"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { parseMoney } from "@/lib/order/pricing";
import { createSupabaseServer } from "@/lib/supabase/server";

export type LoginState = { error: string | null; email: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Completá email y contraseña.", email };

  const supabase = await createSupabaseServer();
  if (!supabase) return { error: "Falta conectar la base de datos (.env).", email };

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "Email o contraseña incorrectos.", email };
  redirect("/admin");
}

export async function logout() {
  const supabase = await createSupabaseServer();
  await supabase?.auth.signOut();
  redirect("/admin/login");
}

const UUID = /^[0-9a-f-]{36}$/i;

function orderId(formData: FormData): string {
  const id = String(formData.get("id") ?? "");
  if (!UUID.test(id)) throw new Error("Pedido inválido.");
  return id;
}

async function updateOrder(id: string, patch: Record<string, unknown>) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("orders").update(patch).eq("id", id);
  if (error) throw new Error(`No se pudo actualizar el pedido: ${error.message}`);
  revalidatePath("/admin", "layout");
}

/** Confirmar suma el pedido a la caja (spec 006, R5–R6). */
export async function confirmOrder(formData: FormData) {
  const id = orderId(formData);
  const isDelivery = formData.get("mode") === "delivery";
  const fee = isDelivery ? parseMoney(String(formData.get("delivery_fee") ?? "")) : null;
  const paidWith = formData.get("paid_with");
  await updateOrder(id, {
    status: "confirmado",
    delivery_fee: fee,
    paid_with: paidWith === "efectivo" || paidWith === "transferencia" ? paidWith : null,
  });
}

export async function cancelOrder(formData: FormData) {
  await updateOrder(orderId(formData), { status: "cancelado" });
}

/** Deshace una confirmación o cancelación hecha por error. */
export async function reopenOrder(formData: FormData) {
  await updateOrder(orderId(formData), { status: "pendiente" });
}
