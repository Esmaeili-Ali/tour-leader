import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import { db } from "@/lib/db";
import { getCurrentUser, isProfileComplete } from "@/lib/auth";
import { durationLabel, faDateTime, faNum, toman } from "@/lib/format";
import { getTourForViewer, seatsLeft, type Itinerary } from "@/features/tours/queries";
import { BookingPanel, type Viewer } from "@/features/bookings/BookingPanel";
import s from "./page.module.scss";

export async function generateMetadata({ params }: PageProps<"/tours/[id]">): Promise<Metadata> {
  const { id } = await params;
  const t = await db.tour.findUnique({ where: { id }, select: { title: true, status: true } });
  return { title: t?.status === "PUBLISHED" ? t.title : "تور" };
}

export default async function TourPage({ params }: PageProps<"/tours/[id]">) {
  const { id } = await params;
  const user = await getCurrentUser();
  const found = await getTourForViewer(id, user?.id);
  if (!found) notFound();
  const { tour, isOwner } = found;

  let viewer: Viewer = { kind: "guest" };
  if (user) {
    const mine = await db.booking.findFirst({
      where: { tourId: tour.id, userId: user.id, status: "CONFIRMED" },
      select: { id: true },
    });
    viewer =
      user.role !== "USER"
        ? { kind: "leader" }
        : mine
          ? { kind: "booked", bookingId: mine.id }
          : isProfileComplete(user)
            ? { kind: "user" }
            : { kind: "incomplete" };
  }

  const left = seatsLeft(tour);
  const open = tour.status === "PUBLISHED" && tour.departureAt > new Date();
  const itinerary = (tour.itinerary as Itinerary) ?? [];
  const route = [tour.origin, ...tour.stops, tour.destination];

  return (
    <div className="container page">
      {isOwner && tour.status !== "PUBLISHED" && (
        <p className={`alert ${tour.status === "CANCELLED" ? "is-error" : "is-warning"} ${s.preview}`}>
          {tour.status === "CANCELLED"
            ? "این تور لغو شده است و فقط شما آن را می‌بینید."
            : "پیش‌نمایش پیش‌نویس: این تور هنوز منتشر نشده و برای مسافران دیده نمی‌شود."}
        </p>
      )}

      <Link href="/tours" className={s.back}>
        <Icon name="arrowLeft" size={16} className={s.backIcon} />
        همه‌ی تورها
      </Link>

      <header className={s.header}>
        <h1>{tour.title}</h1>
        <ol className={s.route} aria-label="مسیر سفر">
          {route.map((city, i) => (
            <li key={`${city}-${i}`}>
              {i > 0 && <Icon name="arrowLeft" size={14} />}
              <span className={i === 0 || i === route.length - 1 ? s.endpoint : undefined}>{city}</span>
            </li>
          ))}
        </ol>
      </header>

      <div className={s.cover}>
        <Image src={tour.coverImage} alt={tour.title} fill priority sizes="(min-width: 1152px) 1104px, 100vw" />
      </div>

      <div className={s.layout}>
        <div>
          <dl className={s.facts}>
            <div>
              <dt>
                <Icon name="calendar" size={18} /> رفت
              </dt>
              <dd>{faDateTime(tour.departureAt)}</dd>
            </div>
            <div>
              <dt>
                <Icon name="calendar" size={18} /> برگشت
              </dt>
              <dd>{faDateTime(tour.returnAt)}</dd>
            </div>
            <div>
              <dt>
                <Icon name="clock" size={18} /> مدت
              </dt>
              <dd>{durationLabel(tour.departureAt, tour.returnAt)}</dd>
            </div>
            <div>
              <dt>
                <Icon name="bus" size={18} /> حمل‌ونقل
              </dt>
              <dd>{tour.transportation}</dd>
            </div>
            <div>
              <dt>
                <Icon name="users" size={18} /> ظرفیت
              </dt>
              <dd>
                {faNum(tour.minCapacity)} تا {faNum(tour.maxCapacity)} نفر
              </dd>
            </div>
            <div>
              <dt>
                <Icon name="ticket" size={18} /> باقی‌مانده
              </dt>
              <dd>{left === 0 ? "تکمیل" : `${faNum(left)} جا`}</dd>
            </div>
          </dl>

          <section className={s.section}>
            <h2>درباره‌ی این سفر</h2>
            <p className={s.prose}>{tour.description}</p>
          </section>

          {itinerary.length > 0 && (
            <section className={s.section}>
              <h2>برنامه‌ی سفر</h2>
              <ol className={s.timeline}>
                {itinerary.map((day, i) => (
                  <li key={i}>
                    <span className={s.dayNo}>روز {faNum(i + 1)}</span>
                    <div>
                      <h3>{day.title}</h3>
                      <p>{day.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}

          <section className={s.section}>
            <h2>شرایط و الزامات</h2>
            {tour.requirements && <p className={s.prose}>{tour.requirements}</p>}
            <p className="hint">لغو رزرو تا ۵ روز پیش از حرکت امکان‌پذیر است.</p>
          </section>

          <section className={`${s.section} ${s.leader}`}>
            <span className={s.avatar} aria-hidden="true">
              {tour.leader.firstName[0]}
            </span>
            <div>
              <p className={s.leaderLabel}>تورلیدر</p>
              <h2>
                {tour.leader.firstName} {tour.leader.lastName}
              </h2>
              {tour.leader.bio && <p className={s.prose}>{tour.leader.bio}</p>}
            </div>
          </section>
        </div>

        <aside className={s.aside} id="booking">
          <BookingPanel
            tourId={tour.id}
            basePrice={tour.basePrice}
            seatsLeft={left}
            open={open}
            services={tour.services.map(({ id, title, description, price }) => ({ id, title, description, price }))}
            viewer={viewer}
          />
        </aside>
      </div>

      {/* Small screens: the panel sits at the end of the page, so keep price + a jump link in reach. */}
      <div className={s.mobileBar}>
        <p>
          <span>هر نفر</span>
          <strong className="num">{toman(tour.basePrice)}</strong>
        </p>
        <a href="#booking" className="btn btn-primary">
          {left === 0 || !open ? "جزئیات ظرفیت" : "انتخاب خدمات و رزرو"}
        </a>
      </div>
    </div>
  );
}
