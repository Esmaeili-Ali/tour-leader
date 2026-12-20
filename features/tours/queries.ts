import "server-only";
import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";

const confirmedCount = { _count: { select: { bookings: { where: { status: "CONFIRMED" as const } } } } };

const cardSelect = {
  id: true,
  title: true,
  origin: true,
  destination: true,
  departureAt: true,
  returnAt: true,
  basePrice: true,
  maxCapacity: true,
  coverImage: true,
  ...confirmedCount,
} satisfies Prisma.TourSelect;

export type TourCardData = Prisma.TourGetPayload<{ select: typeof cardSelect }>;

export const seatsLeft = (t: { maxCapacity: number; _count: { bookings: number } }) =>
  Math.max(0, t.maxCapacity - t._count.bookings);

/** Only published, public, upcoming tours are discoverable. */
const discoverable = (): Prisma.TourWhereInput => ({
  status: "PUBLISHED",
  visibility: "PUBLIC",
  departureAt: { gt: new Date() },
});

export type TourFilters = {
  origin?: string;
  destination?: string;
  from?: Date;
  minPrice?: number;
  maxPrice?: number;
};

export function listPublicTours(f: TourFilters = {}, take?: number) {
  return db.tour.findMany({
    where: {
      ...discoverable(),
      ...(f.origin && { origin: f.origin }),
      ...(f.destination && { destination: f.destination }),
      ...(f.from && { departureAt: { gte: f.from > new Date() ? f.from : new Date() } }),
      ...((f.minPrice !== undefined || f.maxPrice !== undefined) && {
        basePrice: { gte: f.minPrice, lte: f.maxPrice },
      }),
    },
    orderBy: { departureAt: "asc" },
    select: cardSelect,
    take,
  });
}

/** Distinct origins/destinations of discoverable tours, for the filter selects. */
export async function filterOptions() {
  const rows = await db.tour.findMany({
    where: discoverable(),
    select: { origin: true, destination: true },
  });
  const sort = (xs: Set<string>) => [...xs].sort((a, b) => a.localeCompare(b, "fa"));
  return {
    origins: sort(new Set(rows.map((r) => r.origin))),
    destinations: sort(new Set(rows.map((r) => r.destination))),
  };
}

/** One card per destination (soonest tour's cover), for the homepage destination rail. */
export async function popularDestinations(limit = 6) {
  const rows = await db.tour.findMany({
    where: discoverable(),
    orderBy: { departureAt: "asc" },
    select: { destination: true, coverImage: true },
  });
  const seen = new Map<string, { destination: string; coverImage: string; count: number }>();
  for (const r of rows) {
    const hit = seen.get(r.destination);
    if (hit) hit.count++;
    else seen.set(r.destination, { ...r, count: 1 });
  }
  return [...seen.values()].slice(0, limit);
}

/**
 * Tour detail. Published tours are viewable by link (private ones are just unlisted);
 * drafts and cancelled tours are visible only to their own leader.
 */
export async function getTourForViewer(id: string, viewerId?: string) {
  const tour = await db.tour.findUnique({
    where: { id },
    include: {
      services: { orderBy: { price: "asc" } },
      leader: { select: { id: true, firstName: true, lastName: true, bio: true } },
      ...confirmedCount,
    },
  });
  if (!tour) return null;
  const isOwner = viewerId === tour.leaderId;
  if (tour.status !== "PUBLISHED" && !isOwner) return null;
  return { tour, isOwner };
}

export type Itinerary = { title: string; description: string }[];
