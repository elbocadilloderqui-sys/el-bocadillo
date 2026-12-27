import type { DeliveryMode, PaymentMethod } from "@/lib/order/types";

export type OrderStatus = "pendiente" | "confirmado" | "cancelado";

export const statusLabel: Record<OrderStatus, string> = {
  pendiente: "Por confirmar",
  confirmado: "Confirmado",
  cancelado: "Cancelado",
};

export const modeLabel: Record<DeliveryMode, string> = {
  delivery: "Delivery",
  retiro: "Retiro",
  local: "Comer acá",
};

export const paymentLabel: Record<PaymentMethod, string> = {
  efectivo: "Efectivo",
  transferencia: "Transferencia",
};

/**
 * Link de WhatsApp a un teléfono cargado a mano en Argentina:
 * "11 2696-7922" → 5491126967922. Devuelve null si no se puede armar.
 */
export function whatsappLink(phone: string | null): string | null {
  if (!phone) return null;
  let digits = phone.replace(/\D/g, "");
  if (!digits) return null;
  if (digits.startsWith("54")) {
    // ya trae país
  } else {
    if (digits.startsWith("0")) digits = digits.slice(1);
    // "15" después del código de área (formato viejo de celular): 11 15 2696-7922
    if (digits.length === 12 && digits.slice(2, 4) === "15") digits = digits.slice(0, 2) + digits.slice(4);
    if (digits.length !== 10) return null;
    digits = `549${digits}`;
  }
  return `https://wa.me/${digits}`;
}
