import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Cliente con la secret key: saltea RLS. Solo lo usa /api/orders para llamar
 * a create_order. Nunca importarlo desde un componente de cliente.
 */
export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret) return null;
  return createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
}
