import type { TourStatus, Visibility } from "@/generated/prisma/client";

/** Persian label for a tour's state as the leader sees it (never the raw enum). */
export function TourStatusBadge({ status, visibility, departureAt }: { status: TourStatus; visibility: Visibility; departureAt: Date }) {
  if (status === "CANCELLED") return <span className="badge is-danger">لغوشده</span>;
  if (status === "DRAFT") return <span className="badge is-warning">پیش‌نویس</span>;
  if (departureAt <= new Date()) return <span className="badge">برگزارشده</span>;
  return (
    <span className="badge is-success">
      منتشرشده{visibility === "PRIVATE" ? " · خصوصی" : ""}
    </span>
  );
}
