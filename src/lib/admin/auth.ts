import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";

/**
 * Capa de acceso del backoffice: toda página y acción de /admin pasa por acá
 * (spec 006, R8). El proxy solo redirige; la verificación real es esta + RLS.
 */
export async function requireAdmin() {
  // Siempre por pedido: nunca se prerenderiza, haya o no .env al compilar.
  await connection();
  const supabase = await createSupabaseServer();
  if (!supabase) redirect("/admin/login?error=config");
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) redirect("/admin/login");
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (isAdmin !== true) redirect("/admin/login?error=permiso");
  const email = typeof data.claims.email === "string" ? data.claims.email : "";
  return { supabase, email };
}

export type AdminSupabase = Awaited<ReturnType<typeof requireAdmin>>["supabase"];
