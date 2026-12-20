import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { faNum } from "@/lib/format";
import { filterOptions, listPublicTours, popularDestinations } from "@/features/tours/queries";
import { TourCard } from "@/features/tours/TourCard";
import { TourSearch } from "@/features/tours/TourSearch";
import s from "./page.module.scss";

export default async function HomePage() {
  const [upcoming, options, destinations] = await Promise.all([
    listPublicTours({}, 6),
    filterOptions(),
    popularDestinations(),
  ]);

  return (
    <>
      <section className={s.hero}>
        <Image
          src="/tours/isfahan.jpg"
          alt="میدان نقش جهان اصفهان از زیر طاق سردر قیصریه"
          fill
          priority
          sizes="100vw"
          className={s.heroImg}
        />
        <div className={`container ${s.heroText}`}>
          <h1>ایران را با کسی بگرد که راهش را بلد است</h1>
          <p>
            تورهای داخلی را از تورلیدرهای مستقل پیدا کنید، برنامه‌ی روزبه‌روز سفر را ببینید و جای خودتان را
            همین‌جا رزرو کنید.
          </p>
        </div>
      </section>

      <div className="container">
        <div className={s.searchPanel}>
          <TourSearch origins={options.origins} destinations={options.destinations} />
        </div>
      </div>

      <section className={`container ${s.section}`} aria-labelledby="upcoming-title">
        <div className={s.sectionHead}>
          <h2 id="upcoming-title">نزدیک‌ترین حرکت‌ها</h2>
          <Link href="/tours" className={s.more}>
            همه‌ی تورها
            <Icon name="arrowLeft" size={16} />
          </Link>
        </div>
        {upcoming.length ? (
          <div className={s.grid}>
            {upcoming.map((t) => (
              <TourCard key={t.id} tour={t} />
            ))}
          </div>
        ) : (
          <div className="empty">
            <p>فعلاً توری برای نمایش نداریم. به‌زودی برمی‌گردیم.</p>
          </div>
        )}
      </section>

      {destinations.length > 0 && (
        <section className={s.destBand} aria-labelledby="dest-title">
          <div className="container">
            <div className={s.sectionHead}>
              <h2 id="dest-title">به کجا می‌خواهید بروید؟</h2>
            </div>
            <ul className={s.destRail}>
              {destinations.map((d) => (
                <li key={d.destination}>
                  <Link href={`/tours?destination=${encodeURIComponent(d.destination)}`} className={s.dest}>
                    <Image src={d.coverImage} alt="" fill sizes="240px" />
                    <span className={s.destLabel}>
                      <strong>{d.destination}</strong>
                      <span>{faNum(d.count)} تور</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
