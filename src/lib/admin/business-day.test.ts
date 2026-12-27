import { describe, expect, it } from "vitest";
import {
  addDays,
  businessDay,
  formatDayShort,
  formatTime,
  isDay,
  periodRange,
  shiftPeriod,
} from "./business-day";

// Argentina es UTC-3 todo el año: 05:00 AR = 08:00 UTC.
describe("día comercial (corte 05:00 AR)", () => {
  it("un pedido del 28/12 a las 04:59 pertenece al 27/12", () => {
    expect(businessDay(new Date("2026-12-28T07:59:00Z"))).toBe("2026-12-27");
  });

  it("a las 05:00 del 28/12 empieza el día 28", () => {
    expect(businessDay(new Date("2026-12-28T08:00:00Z"))).toBe("2026-12-28");
  });

  it("el turno de la noche (23:30 AR) queda en el mismo día", () => {
    expect(businessDay(new Date("2026-12-28T02:30:00Z"))).toBe("2026-12-27");
  });

  it("cruza fin de año", () => {
    expect(businessDay(new Date("2027-01-01T06:00:00Z"))).toBe("2026-12-31");
  });
});

describe("rangos", () => {
  it("día", () => {
    expect(periodRange("dia", "2026-12-27")).toEqual({ from: "2026-12-27", to: "2026-12-27" });
  });

  it("mes, incluido febrero bisiesto", () => {
    expect(periodRange("mes", "2026-12-27")).toEqual({ from: "2026-12-01", to: "2026-12-31" });
    expect(periodRange("mes", "2028-02-10")).toEqual({ from: "2028-02-01", to: "2028-02-29" });
  });

  it("año", () => {
    expect(periodRange("anio", "2026-06-15")).toEqual({ from: "2026-01-01", to: "2026-12-31" });
  });

  it("navega períodos", () => {
    expect(shiftPeriod("dia", "2026-12-31", 1)).toBe("2027-01-01");
    expect(shiftPeriod("mes", "2026-03-31", -1)).toBe("2026-02-01");
    expect(shiftPeriod("anio", "2026-12-27", -1)).toBe("2025-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("valida fechas", () => {
    expect(isDay("2026-12-27")).toBe(true);
    expect(isDay("2026-02-30")).toBe(false);
    expect(isDay("27/12/2026")).toBe(false);
  });
});

describe("formatos", () => {
  it("hora en Argentina", () => {
    expect(formatTime("2026-12-28T02:41:00Z")).toBe("23:41");
  });

  it("día corto", () => {
    expect(formatDayShort("2026-12-27")).toMatch(/27\/12/);
  });
});
