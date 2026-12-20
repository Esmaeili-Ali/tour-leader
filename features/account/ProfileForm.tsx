"use client";

import Link from "next/link";
import { useActionState } from "react";
import { SubmitButton } from "@/components/SubmitButton";
import { FieldError } from "@/components/FieldError";
import { updateProfile } from "./actions";
import s from "./ProfileForm.module.scss";

export type ProfileDefaults = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  birthDate: string; // YYYY-MM-DD
  gender: string;
};

export function ProfileForm({ defaults, next }: { defaults: ProfileDefaults; next?: string }) {
  const [state, action] = useActionState(updateProfile, null);
  const v = { ...defaults, ...state?.values };
  const fe = state?.fieldErrors ?? {};

  return (
    <form action={action} className={s.form} noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      {state?.error && (
        <p className="alert is-error" role="alert">
          {state.error}
        </p>
      )}

      <div className={s.grid}>
        <div className="field">
          <label className="label" htmlFor="firstName">
            نام
          </label>
          <input id="firstName" name="firstName" className="input" defaultValue={v.firstName} aria-invalid={!!fe.firstName} autoComplete="given-name" />
          <FieldError errors={fe.firstName} />
        </div>
        <div className="field">
          <label className="label" htmlFor="lastName">
            نام خانوادگی
          </label>
          <input id="lastName" name="lastName" className="input" defaultValue={v.lastName} aria-invalid={!!fe.lastName} autoComplete="family-name" />
          <FieldError errors={fe.lastName} />
        </div>
        <div className="field">
          <label className="label" htmlFor="email">
            ایمیل
          </label>
          <input id="email" name="email" type="email" dir="ltr" className="input" defaultValue={v.email} aria-invalid={!!fe.email} autoComplete="email" />
          <FieldError errors={fe.email} />
        </div>
        <div className="field">
          <label className="label" htmlFor="phone">
            شماره‌ی موبایل
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            dir="ltr"
            inputMode="numeric"
            placeholder="09121234567"
            className="input"
            defaultValue={v.phone}
            aria-invalid={!!fe.phone}
            autoComplete="tel"
          />
          <FieldError errors={fe.phone} />
        </div>
        <div className="field">
          <label className="label" htmlFor="birthDate">
            تاریخ تولد (میلادی)
          </label>
          <input id="birthDate" name="birthDate" type="date" className="input" defaultValue={v.birthDate} aria-invalid={!!fe.birthDate} />
          <FieldError errors={fe.birthDate} />
        </div>
        <fieldset className={s.gender}>
          <legend className="label">جنسیت</legend>
          <div className={s.choices}>
            <label className={s.choice}>
              <input type="radio" name="gender" value="FEMALE" defaultChecked={v.gender === "FEMALE"} />
              زن
            </label>
            <label className={s.choice}>
              <input type="radio" name="gender" value="MALE" defaultChecked={v.gender === "MALE"} />
              مرد
            </label>
          </div>
          <FieldError errors={fe.gender} />
        </fieldset>
      </div>

      <div className={s.actions}>
        <SubmitButton pendingText="در حال ذخیره…">{next ? "ذخیره و ادامه‌ی رزرو" : "ذخیره‌ی تغییرات"}</SubmitButton>
        <Link href={next ?? "/dashboard"} className="btn btn-quiet">
          انصراف
        </Link>
      </div>
    </form>
  );
}
