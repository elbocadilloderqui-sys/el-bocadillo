import { describe, expect, it } from "vitest";
import { productsById } from "@/data/menu";
import { buildOrderRecord, normalizePhone } from "./record";
import { emptyCheckout, type CartLine, type Product } from "./types";

const get = (id: string) => productsById.get(id);
const ref = "6f1c2a7e-3b4d-4e5f-8a9b-0c1d2e3f4a5b";

const withVariants = [...productsById.values()].find((p) => p.variants?.length && p.extras?.length) as Product;
const simple = [...productsById.values()].find((p) => !p.variants?.length && p.price) as Product;

const line = (patch: Partial<CartLine> = {}): CartLine => ({
  key: "k",
  productId: withVariants.id,
  variantId: withVariants.variants![1].id,
  extraIds: [withVariants.extras![0].id],
  removed: [],
  note: "",
  qty: 2,
  ...patch,
});

const payload = (patch: Record<string, unknown> = {}) => ({
  clientRef: ref,
  code: "B-0042",
  lines: [line()],
  checkout: { ...emptyCheckout, name: "Juan", phone: "+54 9 11 2696-7922" },
  ...patch,
});

describe("buildOrderRecord", () => {
  it("recalcula precios con el menú e ignora los del navegador", () => {
    const tampered = { ...line(), price: 1, unitPrice: 1, total: 1 };
    const result = buildOrderRecord(payload({ lines: [tampered], subtotal: 5 }), get);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const expectedUnit = withVariants.variants![1].price + withVariants.extras![0].price;
    expect(result.record.items[0].unit_price).toBe(expectedUnit);
    expect(result.record.items[0].line_total).toBe(expectedUnit * 2);
    expect(result.record.subtotal).toBe(expectedUnit * 2);
    expect(result.record.items[0].extras).toEqual([withVariants.extras![0]].map(({ id, label, price }) => ({ id, label, price })));
  });

  it("guarda el mismo texto que el WhatsApp y normaliza el teléfono", () => {
    const result = buildOrderRecord(payload(), get);
    if (!result.ok) throw new Error(result.error);
    expect(result.record.ticket_text).toContain("Comanda B-0042");
    expect(result.record.ticket_text).toContain("*Nombre:* Juan");
    expect(result.record.customer_phone).toBe("5491126967922");
  });

  it("rechaza productos o variantes que no existen", () => {
    expect(buildOrderRecord(payload({ lines: [line({ productId: "inventado" })] }), get).ok).toBe(false);
    expect(buildOrderRecord(payload({ lines: [line({ variantId: "gigante" })] }), get).ok).toBe(false);
  });

  it("descarta extras que no son del producto", () => {
    const result = buildOrderRecord(payload({ lines: [line({ extraIds: ["oro-comestible"] })] }), get);
    if (!result.ok) throw new Error(result.error);
    expect(result.record.items[0].extras).toEqual([]);
  });

  it("rechaza cantidades fuera de rango, sin productos o sin referencia", () => {
    expect(buildOrderRecord(payload({ lines: [line({ qty: 0 })] }), get).ok).toBe(false);
    expect(buildOrderRecord(payload({ lines: [line({ qty: 500 })] }), get).ok).toBe(false);
    expect(buildOrderRecord(payload({ lines: [] }), get).ok).toBe(false);
    expect(buildOrderRecord(payload({ clientRef: "x" }), get).ok).toBe(false);
    expect(buildOrderRecord(payload({ code: "<script>" }), get).ok).toBe(false);
  });

  it("delivery exige dirección; retiro descarta la dirección", () => {
    const noStreet = payload({ checkout: { ...emptyCheckout, name: "Juan", mode: "delivery" } });
    expect(buildOrderRecord(noStreet, get).ok).toBe(false);
    const pickup = buildOrderRecord(
      payload({ lines: [line({ productId: simple.id, variantId: undefined, extraIds: [] })], checkout: { ...emptyCheckout, name: "Ana", street: "Dorrego 1" } }),
      get,
    );
    if (!pickup.ok) throw new Error(pickup.error);
    expect(pickup.record.street).toBeNull();
    expect(pickup.record.customer_phone).toBeNull();
  });

  it("guarda con cuánto abona en efectivo", () => {
    const result = buildOrderRecord(payload({ checkout: { ...emptyCheckout, name: "Juan", cashAmount: "$50.000" } }), get);
    if (!result.ok) throw new Error(result.error);
    expect(result.record.cash_amount).toBe(50000);
  });
});

describe("normalizePhone", () => {
  it("deja solo dígitos y descarta basura", () => {
    expect(normalizePhone("(011) 2696-7922")).toBe("01126967922");
    expect(normalizePhone("abc")).toBe("");
  });
});
