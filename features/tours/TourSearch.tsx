import Link from "next/link";
import { Icon } from "@/components/Icon";
import s from "./TourSearch.module.scss";

type Props = {
  origins: string[];
  destinations: string[];
  values?: Record<string, string | undefined>;
  /** Listing page shows price range and a reset link; homepage hero is compact. */
  withPrice?: boolean;
};

// Plain GET form: filters live in the URL, so results are shareable and work without JS.
export function TourSearch({ origins, destinations, values = {}, withPrice }: Props) {
  return (
    <form action="/tours" method="get" className={`${s.form} ${withPrice ? s.wide : ""}`} role="search">
      <div className="field">
        <label className="label" htmlFor="f-origin">
          مبدأ
        </label>
        <select id="f-origin" name="origin" className="select" defaultValue={values.origin ?? ""}>
          <option value="">همه‌ی شهرها</option>
          {origins.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label className="label" htmlFor="f-destination">
          مقصد
        </label>
        <select id="f-destination" name="destination" className="select" defaultValue={values.destination ?? ""}>
          <option value="">همه‌ی مقصدها</option>
          {destinations.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label className="label" htmlFor="f-from">
          حرکت از تاریخ
        </label>
        <input id="f-from" name="from" type="date" className="input" defaultValue={values.from ?? ""} />
      </div>
      {withPrice && (
        <fieldset className={s.price}>
          <legend className="label">بازه‌ی قیمت (تومان)</legend>
          <div className={s.priceRow}>
            <input
              name="minPrice"
              inputMode="numeric"
              className="input"
              placeholder="از"
              aria-label="حداقل قیمت به تومان"
              defaultValue={values.minPrice ?? ""}
            />
            <input
              name="maxPrice"
              inputMode="numeric"
              className="input"
              placeholder="تا"
              aria-label="حداکثر قیمت به تومان"
              defaultValue={values.maxPrice ?? ""}
            />
          </div>
        </fieldset>
      )}
      <div className={s.actions}>
        <button type="submit" className="btn btn-primary">
          <Icon name="search" size={18} />
          جستجوی تور
        </button>
        {withPrice && Object.values(values).some(Boolean) && (
          <Link href="/tours" className="btn btn-quiet">
            حذف فیلترها
          </Link>
        )}
      </div>
    </form>
  );
}
