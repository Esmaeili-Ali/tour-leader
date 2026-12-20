"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { SubmitButton } from "@/components/SubmitButton";
import { faNum, toman } from "@/lib/format";
import { createBooking } from "./actions";
import { calcTotal } from "./pricing";
import s from "./BookingPanel.module.scss";

export type Viewer =
  | { kind: "guest" }
  | { kind: "incomplete" }
  | { kind: "leader" }
  | { kind: "booked"; bookingId: string }
  | { kind: "user" };

type Props = {
  tourId: string;
  basePrice: number;
  seatsLeft: number;
  open: boolean; // published and not departed
  services: { id: string; title: string; description: string | null; price: number }[];
  viewer: Viewer;
};

export function BookingPanel({ tourId, basePrice, seatsLeft, open, services, viewer }: Props) {
  const [selected, setSelected] = useState<string[]>([]);
  const [state, action] = useActionState(createBooking, null);
  const total = calcTotal(basePrice, services, selected);
  const canBook = viewer.kind === "user" && open && seatsLeft > 0;
  const here = `/tours/${tourId}`;

  const toggle = (id: string, on: boolean) => setSelected((xs) => (on ? [...xs, id] : xs.filter((x) => x !== id)));

  return (
    <form action={action} className={s.panel} aria-labelledby="booking-title">
      <input type="hidden" name="tourId" value={tourId} />
      <div className={s.head}>
        <h2 id="booking-title" className="visually-hidden">
          رزرو این تور
        </h2>
        <p className={s.base}>
          <span>قیمت هر نفر</span>
          <strong className="num">{toman(basePrice)}</strong>
        </p>
        <p className={seatsLeft === 0 ? s.full : s.seats}>
          {seatsLeft === 0 ? "ظرفیت تکمیل است" : `${faNum(seatsLeft)} جای خالی`}
        </p>
      </div>

      {services.length > 0 && (
        <fieldset className={s.services} disabled={!canBook && viewer.kind !== "guest"}>
          <legend>خدمات اختیاری</legend>
          {services.map((sv) => (
            <label key={sv.id} className={s.service}>
              <input
                type="checkbox"
                name="service"
                value={sv.id}
                checked={selected.includes(sv.id)}
                onChange={(e) => toggle(sv.id, e.target.checked)}
              />
              <span className={s.svText}>
                <span>{sv.title}</span>
                {sv.description && <small>{sv.description}</small>}
              </span>
              <span className={`${s.svPrice} num`}>+{toman(sv.price)}</span>
            </label>
          ))}
        </fieldset>
      )}

      <div className={s.total} aria-live="polite">
        <span>مبلغ نهایی</span>
        <strong className="num" key={total}>
          {toman(total)}
        </strong>
      </div>

      {state?.error && (
        <p className="alert is-error" role="alert">
          {state.error}
        </p>
      )}

      {!open ? (
        <p className="alert is-info">ثبت‌نام این تور بسته است.</p>
      ) : viewer.kind === "guest" ? (
        <Link href={`/login?next=${encodeURIComponent(here)}`} className="btn btn-primary btn-block">
          برای رزرو وارد شوید
        </Link>
      ) : viewer.kind === "leader" ? (
        <p className="alert is-info">رزرو فقط با حساب مسافر امکان‌پذیر است.</p>
      ) : viewer.kind === "booked" ? (
        <div className={s.booked}>
          <p className="alert is-success">این تور را رزرو کرده‌اید.</p>
          <Link href={`/bookings/${viewer.bookingId}`} className="btn btn-ghost btn-block">
            مشاهده‌ی رزرو
          </Link>
        </div>
      ) : seatsLeft === 0 ? (
        <button type="button" className="btn btn-block" disabled>
          ظرفیت تکمیل است
        </button>
      ) : viewer.kind === "incomplete" ? (
        <>
          <p className="alert is-warning">برای رزرو، موبایل، تاریخ تولد و جنسیت را در حساب خود کامل کنید.</p>
          <Link href={`/dashboard/profile?next=${encodeURIComponent(here)}`} className="btn btn-primary btn-block">
            تکمیل اطلاعات و ادامه
          </Link>
        </>
      ) : (
        <>
          <SubmitButton className="btn btn-primary btn-block" pendingText="در حال ثبت رزرو…">
            پرداخت آزمایشی و رزرو
          </SubmitButton>
          <p className={s.note}>این پرداخت شبیه‌سازی است و هیچ مبلغی کسر نمی‌شود.</p>
        </>
      )}
    </form>
  );
}
