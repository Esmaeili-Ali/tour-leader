import type { Tour, TourOptionalService } from "@/generated/prisma/client";
import { toLocalInput } from "@/lib/format";
import type { TourFormDefaults } from "./TourForm";
import type { Itinerary } from "./queries";

export const emptyTourDefaults: TourFormDefaults = {
  title: "",
  description: "",
  origin: "",
  destination: "",
  stops: "",
  departureAt: "",
  returnAt: "",
  transportation: "",
  minCapacity: "",
  maxCapacity: "",
  basePrice: "",
  requirements: "",
  visibility: "PUBLIC",
  coverImage: "",
  days: [],
  services: [],
};

export function tourToDefaults(t: Tour & { services: TourOptionalService[] }): TourFormDefaults {
  return {
    title: t.title,
    description: t.description,
    origin: t.origin,
    destination: t.destination,
    stops: t.stops.join("، "),
    departureAt: toLocalInput(t.departureAt),
    returnAt: toLocalInput(t.returnAt),
    transportation: t.transportation,
    minCapacity: String(t.minCapacity),
    maxCapacity: String(t.maxCapacity),
    basePrice: String(t.basePrice),
    requirements: t.requirements,
    visibility: t.visibility,
    coverImage: t.coverImage,
    days: (t.itinerary as Itinerary) ?? [],
    services: t.services.map((s) => ({ id: s.id, title: s.title, description: s.description ?? "", price: String(s.price) })),
  };
}
