import { productsById } from "@/data/menu";
import { buildOrderRecord } from "@/lib/order/record";
import { createServiceClient } from "@/lib/supabase/service";

const MAX_BODY = 64_000;

/**
 * Registra un pedido enviado por WhatsApp (spec 006, R1–R3). El navegador no
 * espera la respuesta: cualquier error acá no frena el pedido del cliente.
 */
export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > MAX_BODY) return Response.json({ error: "Pedido demasiado grande." }, { status: 413 });

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return Response.json({ error: "JSON inválido." }, { status: 400 });
  }

  const result = buildOrderRecord(body, (id) => productsById.get(id));
  if (!result.ok) return Response.json({ error: result.error }, { status: 400 });

  const supabase = createServiceClient();
  if (!supabase) return Response.json({ saved: false, reason: "sin-configurar" }, { status: 503 });

  const userAgent = request.headers.get("user-agent")?.slice(0, 300) ?? null;
  const { data, error } = await supabase.rpc("create_order", { p: { ...result.record, user_agent: userAgent } });
  if (error) {
    console.error("[api/orders] create_order falló", error.message);
    return Response.json({ saved: false }, { status: 500 });
  }
  return Response.json({ saved: true, id: data }, { status: 201 });
}
