import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { requireLeader } from "@/lib/auth";
import { faNum, faShortDate } from "@/lib/format";
import { listLeaderTours } from "@/features/tours/leader-queries";
import { TourStatusBadge } from "@/features/tours/TourStatusBadge";
import { PublishTourButton } from "@/features/tours/LeaderTourActions";
import s from "./page.module.scss";

export const metadata: Metadata = { title: "پنل تورلیدر" };

export default async function LeaderPage({ searchParams }: PageProps<"/leader">) {
  const leader = await requireLeader();
  const [tours, sp] = await Promise.all([listLeaderTours(leader.id), searchParams]);
  const savedTour = typeof sp.tour === "string" ? tours.find((t) => t.id === sp.tour) : undefined;
  const upcoming = tours.filter((t) => t.status === "PUBLISHED" && t.departureAt > new Date());
  const activeBookings = upcoming.reduce((n, t) => n + t._count.bookings, 0);

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <h1>تورهای من</h1>
          <p>
            {faNum(upcoming.length)} تور در حال ثبت‌نام · {faNum(activeBookings)} مسافر ثبت‌نام‌شده
          </p>
        </div>
        <Link href="/leader/tours/new" className="btn btn-primary">
          <Icon name="plus" size={18} />
          تور جدید
        </Link>
      </div>

      {savedTour && (
        <div className={`alert ${sp.saved === "published" ? "is-success" : "is-info"} ${s.flash}`} role="status">
          <span>
            {sp.saved === "published"
              ? `«${savedTour.title}» منتشر شد${savedTour.visibility === "PUBLIC" ? " و در فهرست تورها دیده می‌شود" : " (خصوصی: فقط با لینک)"}.`
              : `«${savedTour.title}» ذخیره شد.`}
          </span>
          <Link href={`/tours/${savedTour.id}`} className={s.flashLink}>
            مشاهده‌ی صفحه‌ی تور
          </Link>
        </div>
      )}

      {tours.length === 0 ? (
        <div className="empty">
          <Icon name="route" size={32} />
          <strong>هنوز توری نساخته‌اید.</strong>
          <p>اولین تور را بسازید؛ می‌توانید آن را پیش‌نویس نگه دارید و بعداً منتشر کنید.</p>
          <Link href="/leader/tours/new" className="btn btn-primary">
            ساخت اولین تور
          </Link>
        </div>
      ) : (
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead>
              <tr>
                <th scope="col">تور</th>
                <th scope="col">حرکت</th>
                <th scope="col">وضعیت</th>
                <th scope="col">رزرو</th>
                <th scope="col">جای خالی</th>
                <th scope="col">
                  <span className="visually-hidden">عملیات</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {tours.map((t) => {
                const booked = t._count.bookings;
                const left = Math.max(0, t.maxCapacity - booked);
                const pct = Math.min(100, Math.round((booked / t.maxCapacity) * 100));
                return (
                  <tr key={t.id} className={t.id === savedTour?.id ? s.highlight : undefined}>
                    <td data-label="تور">
                      <div className={s.tourCell}>
                        <div className={s.thumb}>
                          <Image src={t.coverImage} alt="" fill sizes="64px" />
                        </div>
                        <div>
                          <Link href={`/leader/tours/${t.id}`} className={s.title}>
                            {t.title}
                          </Link>
                          <span className={s.sub}>
                            {t.origin} به {t.destination}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td data-label="حرکت">{faShortDate(t.departureAt)}</td>
                    <td data-label="وضعیت">
                      <TourStatusBadge status={t.status} visibility={t.visibility} departureAt={t.departureAt} />
                    </td>
                    <td data-label="رزرو">
                      <div className={s.capacity}>
                        <span className="num">
                          {faNum(booked)} از {faNum(t.maxCapacity)}
                        </span>
                        <span className={s.bar} aria-hidden="true">
                          <span style={{ inlineSize: `${pct}%` }} />
                        </span>
                        {t.status === "PUBLISHED" && booked < t.minCapacity && (
                          <span className={s.min}>حداقل {faNum(t.minCapacity)} نفر</span>
                        )}
                      </div>
                    </td>
                    <td data-label="جای خالی" className="num">
                      {t.status === "CANCELLED" ? "—" : faNum(left)}
                    </td>
                    <td className={s.actions}>
                      {t.status === "DRAFT" && <PublishTourButton tourId={t.id} />}
                      {t.status !== "CANCELLED" && (
                        <Link href={`/leader/tours/${t.id}/edit`} className="btn btn-quiet btn-sm" aria-label={`ویرایش ${t.title}`}>
                          <Icon name="edit" size={16} />
                          ویرایش
                        </Link>
                      )}
                      <Link href={`/leader/tours/${t.id}`} className="btn btn-quiet btn-sm" aria-label={`مسافران ${t.title}`}>
                        <Icon name="users" size={16} />
                        مسافران
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
