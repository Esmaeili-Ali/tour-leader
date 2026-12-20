import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { durationLabel, faNum, faShortDate, toman } from "@/lib/format";
import { seatsLeft, type TourCardData } from "./queries";
import s from "./TourCard.module.scss";

export function SeatsBadge({ left }: { left: number }) {
  if (left === 0) return <span className="badge is-danger">تکمیل ظرفیت</span>;
  if (left <= 3) return <span className="badge is-warning">فقط {faNum(left)} جا مانده</span>;
  return <span className="badge">{faNum(left)} جای خالی</span>;
}

export function TourCard({ tour, priority }: { tour: TourCardData; priority?: boolean }) {
  const left = seatsLeft(tour);
  return (
    <article className={s.card}>
      <Link href={`/tours/${tour.id}`} className={s.link}>
        <div className={s.media}>
          <Image
            src={tour.coverImage}
            alt=""
            fill
            sizes="(min-width: 993px) 360px, (min-width: 640px) 50vw, 100vw"
            priority={priority}
          />
        </div>
        <div className={s.body}>
          <p className={s.route}>
            {tour.origin}
            <Icon name="arrowLeft" size={14} />
            {tour.destination}
          </p>
          <h3 className={s.title}>{tour.title}</h3>
          <ul className={s.meta}>
            <li>
              <Icon name="calendar" size={16} />
              {faShortDate(tour.departureAt)}
            </li>
            <li>
              <Icon name="clock" size={16} />
              {durationLabel(tour.departureAt, tour.returnAt)}
            </li>
          </ul>
          <div className={s.foot}>
            <p className={s.price}>
              <span className={s.from}>از</span> <strong className="num">{toman(tour.basePrice)}</strong>
            </p>
            <SeatsBadge left={left} />
          </div>
        </div>
      </Link>
    </article>
  );
}
