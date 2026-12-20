import type { Metadata } from "next";
import { faNum } from "@/lib/format";
import { filterOptions, listPublicTours } from "@/features/tours/queries";
import { parseTourFilters } from "@/features/tours/filters";
import { TourCard } from "@/features/tours/TourCard";
import { TourSearch } from "@/features/tours/TourSearch";
import s from "./page.module.scss";

export const metadata: Metadata = { title: "تورها" };

export default async function ToursPage({ searchParams }: PageProps<"/tours">) {
  const { filters, values } = parseTourFilters(await searchParams);
  const [tours, options] = await Promise.all([listPublicTours(filters), filterOptions()]);
  const filtered = Object.values(values).some(Boolean);

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <h1>تورهای پیش رو</h1>
          <p>
            {filtered ? `${faNum(tours.length)} تور با این فیلترها` : `${faNum(tours.length)} تور آماده‌ی ثبت‌نام`}
          </p>
        </div>
      </div>

      <div className={s.filters}>
        <TourSearch origins={options.origins} destinations={options.destinations} values={values} withPrice />
      </div>

      {tours.length ? (
        <div className={s.grid}>
          {tours.map((t, i) => (
            <TourCard key={t.id} tour={t} priority={i < 3} />
          ))}
        </div>
      ) : (
        <div className="empty">
          <strong>توری با این مشخصات پیدا نشد.</strong>
          <p>تاریخ یا بازه‌ی قیمت را تغییر دهید یا فیلترها را حذف کنید.</p>
        </div>
      )}
    </div>
  );
}
