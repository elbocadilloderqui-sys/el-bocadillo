/**
 * Día comercial de El Bocadillo (spec 006, R4): la caja corta a las 05:00
 * hora de Argentina. Un pedido del 28/12 a las 04:59 pertenece al 27/12.
 * La base usa la misma regla (public.business_day); acá solo se replica
 * para elegir rangos y mostrar fechas.
 */
export const BUSINESS_TZ = "America/Argentina/Buenos_Aires";
export const CUTOFF_HOURS = 5;

/** Fecha "YYYY-MM-DD". */
export type Day = string;

const ymd = new Intl.DateTimeFormat("en-CA", {
  timeZone: BUSINESS_TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function businessDay(at: Date): Day {
  return ymd.format(new Date(at.getTime() - CUTOFF_HOURS * 3_600_000));
}

export function isDay(value: unknown): value is Day {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function toUtc(day: Day): Date {
  return new Date(`${day}T00:00:00Z`);
}

function fromUtc(date: Date): Day {
  return date.toISOString().slice(0, 10);
}

export function addDays(day: Day, n: number): Day {
  const date = toUtc(day);
  date.setUTCDate(date.getUTCDate() + n);
  return fromUtc(date);
}

export function addMonths(day: Day, n: number): Day {
  const date = toUtc(day);
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + n);
  return fromUtc(date);
}

export type Period = "dia" | "mes" | "anio";
export const periods: { id: Period; label: string }[] = [
  { id: "dia", label: "Día" },
  { id: "mes", label: "Mes" },
  { id: "anio", label: "Año" },
];

export function isPeriod(value: unknown): value is Period {
  return value === "dia" || value === "mes" || value === "anio";
}

/** Rango inclusivo de días comerciales del período que contiene a `ref`. */
export function periodRange(period: Period, ref: Day): { from: Day; to: Day } {
  if (period === "dia") return { from: ref, to: ref };
  if (period === "mes") {
    const from = `${ref.slice(0, 7)}-01`;
    return { from, to: addDays(addMonths(from, 1), -1) };
  }
  const year = ref.slice(0, 4);
  return { from: `${year}-01-01`, to: `${year}-12-31` };
}

/** Mismo día del período anterior o siguiente. */
export function shiftPeriod(period: Period, ref: Day, step: 1 | -1): Day {
  if (period === "dia") return addDays(ref, step);
  if (period === "mes") return addMonths(ref, step);
  return `${Number(ref.slice(0, 4)) + step}-01-01`;
}

const dayLong = new Intl.DateTimeFormat("es-AR", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" });
const weekdayShort = new Intl.DateTimeFormat("es-AR", { timeZone: "UTC", weekday: "short" });
const monthLong = new Intl.DateTimeFormat("es-AR", { timeZone: "UTC", month: "long", year: "numeric" });
const monthShort = new Intl.DateTimeFormat("es-AR", { timeZone: "UTC", month: "short" });

/** "sábado 27 de diciembre" */
export function formatDayLong(day: Day): string {
  return dayLong.format(toUtc(day));
}

/** "dom 27/12" */
export function formatDayShort(day: Day): string {
  const weekday = weekdayShort.format(toUtc(day)).replace(".", "");
  return `${weekday} ${Number(day.slice(8, 10))}/${Number(day.slice(5, 7))}`;
}

export function formatPeriod(period: Period, ref: Day): string {
  if (period === "dia") return formatDayLong(ref);
  if (period === "mes") return monthLong.format(toUtc(ref));
  return ref.slice(0, 4);
}

/** "dic" */
export function formatMonthShort(day: Day): string {
  return monthShort.format(toUtc(day)).replace(".", "");
}

const time = new Intl.DateTimeFormat("es-AR", { timeZone: BUSINESS_TZ, hour: "2-digit", minute: "2-digit", hour12: false });

/** Hora del pedido en Argentina: "23:41". */
export function formatTime(iso: string): string {
  return time.format(new Date(iso));
}
