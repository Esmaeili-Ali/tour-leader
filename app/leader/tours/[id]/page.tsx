import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import { requireLeader } from "@/lib/auth";
import { faDate, faDateTime, faNum, toman } from "@/lib/format";
import { getLeaderTour } from "@/features/tours/leader-queries";
import { TourStatusBadge } from "@/features/tours/TourStatusBadge";
import { CancelTourButton, PublishTourButton } from "@/features/tours/LeaderTourActions";
import s from "./page.module.scss";

export const metadata: Metadata = { title: "مسافران تور" };

export default async function LeaderTourPage({ params }: PageProps<"/leader/tours/[id]">) {
  const leader = await requireLeader();
  const { id } = await params;
  const tour = await getLeaderTour(id, leader.id);
  if (!tour) notFound();

  const active = tour.bookings.filter((b) => b.status === "CONFIRMED");
  const cancelled = tour.bookings.filter((b) => b.status === "CANCELLED");
  const left = Math.max(0, tour.maxCapacity - active.length);
  const revenue = active.reduce((n, b) => n + b.totalPrice, 0);
  const upcoming = tour.departureAt > new Date();

  return (
    <div className="container page">
      <Link href="/leader" className={s.back}>
        <Icon name="arrowLeft" size={16} className={s.backIcon} />
        تورهای من
      </Link>

      <div className="page-head">
        <div>
          <div className={s.titleRow}>
            <h1>{tour.title}</h1>
            <TourStatusBadge status={tour.status} visibility={tour.visibility} departureAt={tour.departureAt} />
          </div>
          <p>
            {tour.origin} به {tour.destination} · حرکت {faDateTime(tour.departureAt)}
          </p>
        </div>
        <div className={s.headActions}>
          <Link href={`/tours/${tour.id}`} className="btn btn-quiet">
            <Icon name="eye" size={18} />
            صفحه‌ی عمومی
          </Link>
          {tour.status !== "CANCELLED" && (
            <Link href={`/leader/tours/${tour.id}/edit`} className="btn btn-ghost">
              <Icon name="edit" size={18} />
              ویرایش
            </Link>
          )}
          {tour.status === "DRAFT" && <PublishTourButton tourId={tour.id} />}
        </div>
      </div>

      {tour.status === "CANCELLED" && (
        <p className="alert is-error" style={{ marginBottom: 24 }}>
          این تور لغو شده و همه‌ی رزروهای فعال آن نیز لغو شده‌اند.
        </p>
      )}

      <dl className={s.summary}>
        <div>
          <dt>رزرو فعال</dt>
          <dd className="num">
            {faNum(active.length)} از {faNum(tour.maxCapacity)}
          </dd>
        </div>
        <div>
          <dt>جای خالی</dt>
          <dd className="num">{tour.status === "CANCELLED" ? "—" : faNum(left)}</dd>
        </div>
        <div>
          <dt>حداقل ظرفیت</dt>
          <dd className="num">
            {faNum(tour.minCapacity)} نفر{" "}
            {active.length >= tour.minCapacity ? <span className="badge is-success">رسیده</span> : null}
          </dd>
        </div>
        <div>
          <dt>جمع مبالغ (آزمایشی)</dt>
          <dd className="num">{toman(revenue)}</dd>
        </div>
      </dl>

      <section aria-labelledby="pax-title">
        <h2 id="pax-title" className={s.h2}>
          مسافران
        </h2>
        {tour.bookings.length === 0 ? (
          <div className="empty">
            <Icon name="users" size={32} />
            <strong>هنوز کسی این تور را رزرو نکرده است.</strong>
          </div>
        ) : (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th scope="col">مسافر</th>
                  <th scope="col">موبایل</th>
                  <th scope="col">خدمات انتخابی</th>
                  <th scope="col">مبلغ</th>
                  <th scope="col">وضعیت</th>
                </tr>
              </thead>
              <tbody>
                {[...active, ...cancelled].map((b) => (
                  <tr key={b.id} className={b.status === "CANCELLED" ? s.muted : undefined}>
                    <td data-label="مسافر">
                      <strong>
                        {b.user.firstName} {b.user.lastName}
                      </strong>
                      <span className={s.sub}>رزرو در {faDate(b.createdAt)}</span>
                    </td>
                    <td data-label="موبایل" dir="ltr" className={s.ltrCell}>
                      {b.user.phone ?? "—"}
                    </td>
                    <td data-label="خدمات انتخابی">{b.services.length ? b.services.map((x) => x.title).join("، ") : "—"}</td>
                    <td data-label="مبلغ" className="num">
                      {toman(b.totalPrice)}
                    </td>
                    <td data-label="وضعیت">
                      {b.status === "CONFIRMED" ? <span className="badge is-success">قطعی</span> : <span className="badge is-danger">لغوشده</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {tour.status !== "CANCELLED" && upcoming && (
        <section className={s.danger} aria-labelledby="danger-title">
          <div>
            <h2 id="danger-title">لغو تور</h2>
            <p>با لغو تور، همه‌ی رزروهای فعال آن لغو می‌شوند و در تاریخچه‌ی مسافران باقی می‌مانند.</p>
          </div>
          <CancelTourButton tourId={tour.id} activeBookings={active.length} />
        </section>
      )}
    </div>
  );
}
