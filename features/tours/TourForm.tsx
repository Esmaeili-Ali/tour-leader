"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useState } from "react";
import { Icon } from "@/components/Icon";
import { FieldError } from "@/components/FieldError";
import { SubmitButton } from "@/components/SubmitButton";
import { saveTour } from "./actions";
import { TOUR_IMAGES } from "./images";
import s from "./TourForm.module.scss";

export type TourFormDefaults = {
  title: string;
  description: string;
  origin: string;
  destination: string;
  stops: string;
  departureAt: string; // datetime-local value
  returnAt: string;
  transportation: string;
  minCapacity: string;
  maxCapacity: string;
  basePrice: string;
  requirements: string;
  visibility: "PUBLIC" | "PRIVATE";
  coverImage: string;
  days: { title: string; description: string }[];
  services: { id?: string; title: string; description: string; price: string }[];
};

let seq = 0;
const key = () => `r${++seq}`;

export function TourForm({
  tourId,
  status,
  defaults,
}: {
  tourId?: string;
  status?: "DRAFT" | "PUBLISHED";
  defaults: TourFormDefaults;
}) {
  const [state, action] = useActionState(saveTour, null);
  const [days, setDays] = useState(() => (defaults.days.length ? defaults.days : [{ title: "", description: "" }]).map((d) => ({ ...d, key: key() })));
  const [services, setServices] = useState(() => defaults.services.map((sv) => ({ ...sv, key: key() })));
  // Scalar fields only: rows (days/services) live in client state above.
  const scalars = Object.entries(defaults).filter((e): e is [string, string] => typeof e[1] === "string");
  const v: Record<string, string> = { ...Object.fromEntries(scalars), ...state?.values };
  const fe = state?.fieldErrors ?? {};

  const field = (name: keyof TourFormDefaults, label: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}, hint?: string) => (
    <div className="field">
      <label className="label" htmlFor={`t-${name}`}>
        {label}
      </label>
      <input id={`t-${name}`} name={name} className="input" defaultValue={v[name]} aria-invalid={!!fe[name]} {...extra} />
      {hint && <span className="hint">{hint}</span>}
      <FieldError errors={fe[name]} />
    </div>
  );

  return (
    <form action={action} className={s.form} noValidate>
      {tourId && <input type="hidden" name="tourId" value={tourId} />}

      {state?.error && (
        <p className="alert is-error" role="alert">
          {state.error}
        </p>
      )}

      <section className={s.block}>
        <h2>اطلاعات اصلی</h2>
        {field("title", "عنوان تور", { placeholder: "مثلاً: اصفهان، نصف جهان" })}
        <div className="field">
          <label className="label" htmlFor="t-description">
            توضیحات
          </label>
          <textarea id="t-description" name="description" className="textarea" rows={5} defaultValue={v.description} aria-invalid={!!fe.description} />
          <FieldError errors={fe.description} />
        </div>
        <div className={s.grid2}>
          {field("origin", "مبدأ", { placeholder: "تهران" })}
          {field("destination", "مقصد اصلی", { placeholder: "اصفهان" })}
        </div>
        {field("stops", "توقف‌های میانی (اختیاری)", { placeholder: "کاشان، نطنز" }, "شهرها را با ویرگول جدا کنید.")}
      </section>

      <section className={s.block}>
        <h2>زمان، ظرفیت و قیمت</h2>
        <div className={s.grid2}>
          {field("departureAt", "حرکت", { type: "datetime-local" }, "به وقت تهران")}
          {field("returnAt", "بازگشت", { type: "datetime-local" })}
        </div>
        {field("transportation", "حمل‌ونقل", { placeholder: "اتوبوس VIP رفت و برگشت" })}
        <div className={s.grid3}>
          {field("minCapacity", "حداقل ظرفیت", { inputMode: "numeric", dir: "ltr" })}
          {field("maxCapacity", "حداکثر ظرفیت", { inputMode: "numeric", dir: "ltr" })}
          {field("basePrice", "قیمت پایه (تومان)", { inputMode: "numeric", dir: "ltr", placeholder: "4850000" })}
        </div>
      </section>

      <section className={s.block}>
        <div className={s.blockHead}>
          <h2>برنامه‌ی روزبه‌روز</h2>
          <button type="button" className="btn btn-quiet btn-sm" onClick={() => setDays((d) => [...d, { title: "", description: "", key: key() }])}>
            <Icon name="plus" size={16} />
            افزودن روز
          </button>
        </div>
        <ol className={s.rows}>
          {days.map((d, i) => (
            <li key={d.key} className={s.row}>
              <span className={s.dayNo}>روز {(i + 1).toLocaleString("fa-IR")}</span>
              <div className={s.rowFields}>
                <input
                  name={`days.${i}.title`}
                  className="input"
                  placeholder="عنوان روز"
                  aria-label={`عنوان روز ${i + 1}`}
                  value={d.title}
                  onChange={(e) => setDays((xs) => xs.map((x) => (x.key === d.key ? { ...x, title: e.target.value } : x)))}
                />
                <textarea
                  name={`days.${i}.description`}
                  className="textarea"
                  rows={2}
                  placeholder="برنامه‌ی این روز"
                  aria-label={`برنامه‌ی روز ${i + 1}`}
                  value={d.description}
                  onChange={(e) => setDays((xs) => xs.map((x) => (x.key === d.key ? { ...x, description: e.target.value } : x)))}
                />
              </div>
              <button
                type="button"
                className="btn btn-quiet btn-sm"
                aria-label={`حذف روز ${i + 1}`}
                onClick={() => setDays((xs) => xs.filter((x) => x.key !== d.key))}
              >
                <Icon name="x" size={16} />
              </button>
            </li>
          ))}
        </ol>
      </section>

      <section className={s.block}>
        <div className={s.blockHead}>
          <h2>خدمات اختیاری</h2>
          <button
            type="button"
            className="btn btn-quiet btn-sm"
            onClick={() => setServices((xs) => [...xs, { title: "", description: "", price: "", key: key() }])}
          >
            <Icon name="plus" size={16} />
            افزودن خدمت
          </button>
        </div>
        {services.length === 0 ? (
          <p className="hint">مثلاً اتاق یک‌نفره، بیمه‌ی تکمیلی یا ناهار. مسافر هنگام رزرو انتخاب می‌کند.</p>
        ) : (
          <ul className={s.rows}>
            {services.map((sv, i) => (
              <li key={sv.key} className={s.row}>
                {sv.id && <input type="hidden" name={`services.${i}.id`} value={sv.id} />}
                <div className={s.serviceFields}>
                  <input
                    name={`services.${i}.title`}
                    className="input"
                    placeholder="عنوان خدمت"
                    aria-label={`عنوان خدمت ${i + 1}`}
                    value={sv.title}
                    onChange={(e) => setServices((xs) => xs.map((x) => (x.key === sv.key ? { ...x, title: e.target.value } : x)))}
                  />
                  <input
                    name={`services.${i}.price`}
                    className="input"
                    inputMode="numeric"
                    dir="ltr"
                    placeholder="قیمت (تومان)"
                    aria-label={`قیمت خدمت ${i + 1} به تومان`}
                    value={sv.price}
                    onChange={(e) => setServices((xs) => xs.map((x) => (x.key === sv.key ? { ...x, price: e.target.value } : x)))}
                  />
                  <input
                    name={`services.${i}.description`}
                    className={`input ${s.wide}`}
                    placeholder="توضیح کوتاه (اختیاری)"
                    aria-label={`توضیح خدمت ${i + 1}`}
                    value={sv.description}
                    onChange={(e) => setServices((xs) => xs.map((x) => (x.key === sv.key ? { ...x, description: e.target.value } : x)))}
                  />
                </div>
                <button
                  type="button"
                  className="btn btn-quiet btn-sm"
                  aria-label={`حذف خدمت ${i + 1}`}
                  onClick={() => setServices((xs) => xs.filter((x) => x.key !== sv.key))}
                >
                  <Icon name="x" size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
        {tourId && <p className="hint">تغییر خدمات یا قیمت‌ها روی رزروهای ثبت‌شده اثری ندارد.</p>}
      </section>

      <section className={s.block}>
        <h2>شرایط، نمایش و تصویر</h2>
        <div className="field">
          <label className="label" htmlFor="t-requirements">
            شرایط و الزامات
          </label>
          <textarea id="t-requirements" name="requirements" className="textarea" rows={3} defaultValue={v.requirements} />
        </div>

        <fieldset className={s.fieldset}>
          <legend className="label">نمایش</legend>
          <div className={s.choices}>
            <label className={s.choice}>
              <input type="radio" name="visibility" value="PUBLIC" defaultChecked={v.visibility !== "PRIVATE"} />
              <span>
                <strong>عمومی</strong>
                <small>در فهرست تورها دیده می‌شود.</small>
              </span>
            </label>
            <label className={s.choice}>
              <input type="radio" name="visibility" value="PRIVATE" defaultChecked={v.visibility === "PRIVATE"} />
              <span>
                <strong>خصوصی</strong>
                <small>فقط با لینک مستقیم.</small>
              </span>
            </label>
          </div>
        </fieldset>

        <fieldset className={s.fieldset}>
          <legend className="label">تصویر کاور</legend>
          <div className={s.covers}>
            {TOUR_IMAGES.map((img) => (
              <label key={img.src} className={s.cover}>
                <input type="radio" name="coverImage" value={img.src} defaultChecked={v.coverImage === img.src} />
                <Image src={img.src} alt="" width={160} height={100} />
                <span>{img.label}</span>
              </label>
            ))}
          </div>
          <FieldError errors={fe.coverImage} />
        </fieldset>
      </section>

      <div className={s.actions}>
        {status === "PUBLISHED" ? (
          <SubmitButton name="intent" value="save" pendingText="در حال ذخیره…">
            ذخیره‌ی تغییرات
          </SubmitButton>
        ) : (
          <>
            <SubmitButton name="intent" value="publish" pendingText="در حال انتشار…">
              ذخیره و انتشار
            </SubmitButton>
            <SubmitButton name="intent" value="draft" className="btn btn-ghost" pendingText="در حال ذخیره…">
              ذخیره‌ی پیش‌نویس
            </SubmitButton>
          </>
        )}
        <Link href="/leader" className="btn btn-quiet">
          انصراف
        </Link>
      </div>
    </form>
  );
}
