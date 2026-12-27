import { describe, expect, it } from "vitest";
import { whatsappLink } from "./format";

describe("whatsappLink", () => {
  it("arma el link argentino desde formatos comunes", () => {
    expect(whatsappLink("11 2696-7922")).toBe("https://wa.me/5491126967922");
    expect(whatsappLink("011 2696-7922")).toBe("https://wa.me/5491126967922");
    expect(whatsappLink("11 15 2696-7922")).toBe("https://wa.me/5491126967922");
    expect(whatsappLink("5491126967922")).toBe("https://wa.me/5491126967922");
  });

  it("descarta lo que no es un teléfono", () => {
    expect(whatsappLink(null)).toBeNull();
    expect(whatsappLink("123")).toBeNull();
  });
});
