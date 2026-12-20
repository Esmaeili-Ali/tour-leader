import "server-only";
import { db } from "@/lib/db";

const confirmed = { _count: { select: { bookings: { where: { status: "CONFIRMED" as const } } } } };

/** Tours of the given leader only (leaderId comes from the session). */
export function listLeaderTours(leaderId: string) {
  return db.tour.findMany({
    where: { leaderId },
    orderBy: [{ departureAt: "asc" }],
    select: {
      id: true,
      title: true,
      origin: true,
      destination: true,
      departureAt: true,
      status: true,
      visibility: true,
      maxCapacity: true,
      minCapacity: true,
      coverImage: true,
      ...confirmed,
    },
  });
}

export function getLeaderTour(id: string, leaderId: string) {
  return db.tour.findFirst({
    where: { id, leaderId },
    include: {
      services: { orderBy: { price: "asc" } },
      bookings: {
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { firstName: true, lastName: true, phone: true, email: true, gender: true } },
          services: { select: { title: true } },
        },
      },
      ...confirmed,
    },
  });
}
