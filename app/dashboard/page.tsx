import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { isProfileComplete, requireUser } from "@/lib/auth";
import { faDate, faShortDate, toman } from "@/lib/format";
import { listMyBookings } from "@/features/bookings/queries";
import { BookingBadge } from "@/features/bookings/status";
import s from "./page.module.scss";

export const metadata: Metadata = { title: "سفرهای من" };

const genderLabel = { MALE: "مرد", FEMALE: "زن" } as const;

export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const user = await requireUser("/dashboard");
  const [bookings, { saved }] = await Promise.all([listMyBookings(user.id), searchParams]);
  const complete = isProfileComplete(user);

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <h1>سلام {user.firstName}</h1>
          <p>رزروهایتان و اطلاعات حساب را این‌جا می‌بینید.</p>
        </div>
        <Link href="/tours" className="btn btn-ghost">
          <Icon name="search" size={18} />
          دیدن تورها
        </Link>
      </div>

      {saved && (
        <p className={`alert is-success ${s.flash}`} role="status">
          اطلاعات حساب ذخیره شد.
        </p>
      )}

      <div className={s.layout}>
        <section aria-labelledby="bookings-title">
          <h2 id="bookings-title" className={s.h2}>
            رزروهای من
          </h2>
          {bookings.length ? (
            <ul className={s.list}>
              {bookings.map((b) => (
                <li key={b.id}>
                  <Link href={`/bookings/${b.id}`} className={s.row}>
                    <div className={s.thumb}>
                      <Image src={b.tour.coverImage} alt="" fill sizes="112px" />
                    </div>
                    <div className={s.info}>
                      <strong>{b.tour.title}</strong>
                      <span className={s.sub}>
                        {b.tour.origin} به {b.tour.destination} · حرکت {faShortDate(b.tour.departureAt)}
                      </span>
                    </div>
                    <div className={s.end}>
                      <BookingBadge status={b.status} tour={b.tour} />
                      <span className="num">{toman(b.totalPrice)}</span>
                    </div>
                    <Icon name="arrowLeft" size={18} className={s.chev} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="empty">
              <Icon name="ticket" size={32} />
              <strong>هنوز توری رزرو نکرده‌اید.</strong>
              <Link href="/tours" className="btn btn-primary">
                پیدا کردن اولین سفر
              </Link>
            </div>
          )}
        </section>

        <aside className={`panel ${s.profile}`} aria-labelledby="profile-title">
          <div className={s.profileHead}>
            <h2 id="profile-title" className={s.h2}>
              اطلاعات حساب
            </h2>
            <Link href="/dashboard/profile" className="btn btn-quiet btn-sm">
              <Icon name="edit" size={16} />
              ویرایش
            </Link>
          </div>
          {!complete && (
            <p className="alert is-warning">برای رزرو تور، شماره‌ی موبایل، تاریخ تولد و جنسیت را تکمیل کنید.</p>
          )}
          <dl className={s.dl}>
            <div>
              <dt>نام</dt>
              <dd>
                {user.firstName} {user.lastName}
              </dd>
            </div>
            <div>
              <dt>ایمیل</dt>
              <dd dir="ltr">{user.email}</dd>
            </div>
            <div>
              <dt>موبایل</dt>
              <dd dir="ltr">{user.phone ?? "—"}</dd>
            </div>
            <div>
              <dt>تاریخ تولد</dt>
              <dd>{user.birthDate ? faDate(user.birthDate) : "—"}</dd>
            </div>
            <div>
              <dt>جنسیت</dt>
              <dd>{user.gender ? genderLabel[user.gender] : "—"}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
