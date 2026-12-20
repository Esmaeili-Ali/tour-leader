import { asciiDigits } from "@/lib/forms";
import type { TourFilters } from "./queries";

type SP = Record<string, string | string[] | undefined>;

const str = (v: SP[string]) => (typeof v === "string" && v.trim() ? v.trim().slice(0, 80) : undefined);

function price(v: SP[string]) {
  const raw = str(v);
  if (!raw) return undefined;
  const n = Number(asciiDigits(raw).replace(/[^\d]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

/** Turns untrusted URL params into safe query filters; invalid values are ignored. */
export function parseTourFilters(sp: SP): { filters: TourFilters; values: Record<string, string | undefined> } {
  const from = str(sp.from);
  const fromDate = from && /^\d{4}-\d{2}-\d{2}$/.test(from) ? new Date(`${from}T00:00:00+03:30`) : undefined;
  const filters: TourFilters = {
    origin: str(sp.origin),
    destination: str(sp.destination),
    from: fromDate && !Number.isNaN(fromDate.getTime()) ? fromDate : undefined,
    minPrice: price(sp.minPrice),
    maxPrice: price(sp.maxPrice),
  };
  return {
    filters,
    values: {
      origin: filters.origin,
      destination: filters.destination,
      from: filters.from ? from : undefined,
      minPrice: filters.minPrice?.toString(),
      maxPrice: filters.maxPrice?.toString(),
    },
  };
}
