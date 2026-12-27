import type { OrderPayload } from "./record";

/** UUID v4; crypto.randomUUID solo existe en https/localhost. */
export function newClientRef(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/**
 * Registra el pedido para el backoffice (spec 006, R1). No se espera ni se
 * muestra nada: si falla, el pedido igual sale por WhatsApp. `keepalive`
 * deja terminar el envío aunque la pestaña navegue a WhatsApp.
 */
export function recordOrder(payload: OrderPayload): void {
  try {
    void fetch("/api/orders", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Navegadores viejos sin fetch/keepalive: el pedido sigue por WhatsApp.
  }
}
