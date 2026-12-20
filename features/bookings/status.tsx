import type { BookingStatus, TourStatus } from "@/generated/prisma/client";

/** Users never see raw enum values; this maps booking state to Persian labels. */
export function bookingState(b: { status: BookingStatus; tour: { status: TourStatus; departureAt: Date } }) {
  if (b.status === "CANCELLED")
    return b.tour.status === "CANCELLED"
      ? { label: "تور لغو شد", tone: "is-danger" }
      : { label: "لغوشده", tone: "is-danger" };
  if (b.tour.departureAt < new Date()) return { label: "انجام‌شده", tone: "" };
  return { label: "قطعی", tone: "is-success" };
}

export function BookingBadge(props: Parameters<typeof bookingState>[0]) {
  const { label, tone } = bookingState(props);
  return <span className={`badge ${tone}`}>{label}</span>;
}

export const CANCEL_CUTOFF_DAYS = 5;

/** Users may cancel a confirmed booking until 5 days before departure. */
export function canUserCancel(b: { status: BookingStatus; tour: { departureAt: Date } }, now = new Date()) {
  return b.status === "CONFIRMED" && b.tour.departureAt.getTime() - now.getTime() >= CANCEL_CUTOFF_DAYS * 86_400_000;
}
