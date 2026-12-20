import "server-only";
import { db } from "@/lib/db";

const tourSummary = {
  select: {
    id: true,
    title: true,
    origin: true,
    destination: true,
    departureAt: true,
    returnAt: true,
    coverImage: true,
    status: true,
    transportation: true,
    leader: { select: { firstName: true, lastName: true, phone: true } },
  },
} as const;

/** The signed-in user's own bookings only (userId comes from the session, never the URL). */
export function listMyBookings(userId: string) {
  return db.booking.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { tour: tourSummary, services: true },
  });
}

export function getMyBooking(id: string, userId: string) {
  return db.booking.findFirst({
    where: { id, userId },
    include: { tour: tourSummary, services: true },
  });
}
