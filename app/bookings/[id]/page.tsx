import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import { requireUser } from "@/lib/auth";
import { durationLabel, faDate, faDateTime, faNum, toman } from "@/lib/format";
import { getMyBooking } from "@/features/bookings/queries";
import { BookingBadge, CANCEL_CUTOFF_DAYS, canUserCancel } from "@/features/bookings/status";
import { CancelBooking } from "@/features/bookings/CancelBooking";
import s from "./page.module.scss";

export const metadata: Metadata = { title: "جزئیات رزرو" };

export default async function BookingPage({ params, searchParams }: PageProps<"/bookings/[id]">) {
  const { id } = await params;
  const user = await requireUser(`/bookings/${id}`);
  const [booking, { success }] = await Promise.all([getMyBooking(id, user.id), searchParams]);
  if (!booking) notFound();
  const { tour } = booking;

  return (
    <div className="container page" style={{ maxWidth: 880 }}>
      {success && booking.status === "CONFIRMED" ? (
        <div className={`${s.success} rise`} role="status">
          <span className={s.check} aria-hidden="true">
            <Icon name="check" size={28} />
          </span>
          <div>
            <h1>رزرو شما ثبت شد</h1>
            <p>
              جای شما در «{tour.title}» قطعی است. این پرداخت آزمایشی بود و هیچ مبلغی از حساب شما کسر نشده است.
            </p>
          </div>
        </div>
      ) : (
        <div className="page-head">
          <div>
            <h1>جزئیات رزرو</h1>
            <p>ثبت‌شده در {faDate(booking.createdAt)}</p>
          </div>
          <BookingBadge status={booking.status} tour={tour} />
        </div>
      )}

      <article className={`panel ${s.card}`}>
        <div className={s.tour}>
          <div className={s.thumb}>
            <Image src={tour.coverImage} alt="" fill sizes="200px" />
          </div>
          <div className={s.tourInfo}>
            <Link href={`/tours/${tour.id}`} className={s.tourTitle}>
              {tour.title}
            </Link>
            <ul className={s.meta}>
              <li>
                <Icon name="route" size={16} />
                {tour.origin} به {tour.destination}
              </li>
              <li>
                <Icon name="calendar" size={16} />
                {faDateTime(tour.departureAt)}
              </li>
              <li>
                <Icon name="clock" size={16} />
                {durationLabel(tour.departureAt, tour.returnAt)}
              </li>
              <li>
                <Icon name="bus" size={16} />
                {tour.transportation}
              </li>
              <li>
                <Icon name="user" size={16} />
                تورلیدر: {tour.leader.firstName} {tour.leader.lastName}
              </li>
            </ul>
          </div>
        </div>

        <div className={s.receipt}>
          <h2>صورت‌حساب</h2>
          <dl>
            <div>
              <dt>قیمت پایه‌ی تور</dt>
              <dd className="num">{toman(booking.basePrice)}</dd>
            </div>
            {booking.services.map((sv) => (
              <div key={sv.id}>
                <dt>{sv.title}</dt>
                <dd className="num">{toman(sv.price)}</dd>
              </div>
            ))}
            <div className={s.total}>
              <dt>مبلغ کل</dt>
              <dd className="num">{toman(booking.totalPrice)}</dd>
            </div>
          </dl>
          <p className="hint">پرداخت در این نسخه شبیه‌سازی شده است.</p>
        </div>

        {booking.status === "CANCELLED" && booking.cancelledAt && (
          <p className="alert is-error">
            {tour.status === "CANCELLED" ? "این تور توسط تورلیدر لغو شد" : "این رزرو لغو شد"} — {faDate(booking.cancelledAt)}
          </p>
        )}
      </article>

      <div className={s.actions}>
        <Link href="/dashboard" className="btn btn-ghost">
          بازگشت به سفرهای من
        </Link>
        {canUserCancel(booking) && <CancelBooking bookingId={booking.id} />}
      </div>
      {booking.status === "CONFIRMED" && !canUserCancel(booking) && tour.departureAt > new Date() && (
        <p className="hint" style={{ marginTop: 8 }}>
          لغو رزرو تا {faNum(CANCEL_CUTOFF_DAYS)} روز پیش از حرکت امکان‌پذیر است.
        </p>
      )}
    </div>
  );
}
