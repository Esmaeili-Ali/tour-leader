"use client";

import Link from "next/link";
import { useActionState } from "react";
import { SubmitButton } from "@/components/SubmitButton";
import { FieldError } from "@/components/FieldError";
import { login, register } from "./actions";
import s from "./AuthShell.module.scss";

export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useActionState(login, null);
  const v = state?.values ?? {};
  const fe = state?.fieldErrors ?? {};
  return (
    <>
      <form action={action} className={s.form} noValidate>
        {next && <input type="hidden" name="next" value={next} />}
        {state?.error && (
          <p className="alert is-error" role="alert">
            {state.error}
          </p>
        )}
        <div className="field">
          <label className="label" htmlFor="email">
            ایمیل
          </label>
          <input
            id="email"
            name="email"
            type="email"
            dir="ltr"
            autoComplete="email"
            className="input"
            defaultValue={v.email}
            aria-invalid={!!fe.email}
            required
          />
          <FieldError errors={fe.email} />
        </div>
        <div className="field">
          <label className="label" htmlFor="password">
            رمز عبور
          </label>
          <input
            id="password"
            name="password"
            type="password"
            dir="ltr"
            autoComplete="current-password"
            className="input"
            aria-invalid={!!fe.password}
            required
          />
          <FieldError errors={fe.password} />
        </div>
        <SubmitButton className="btn btn-primary btn-block" pendingText="در حال ورود…">
          ورود
        </SubmitButton>
      </form>
      <p className={s.switch}>
        حساب ندارید؟{" "}
        <Link href={next ? `/register?next=${encodeURIComponent(next)}` : "/register"}>ثبت‌نام کنید</Link>
      </p>
      <p className={s.demo}>
        حساب‌های نمایشی: <code>user@demo.ir</code> و <code>leader@demo.ir</code> با رمز <code>demo1234</code>
      </p>
    </>
  );
}

export function RegisterForm({ next }: { next?: string }) {
  const [state, action] = useActionState(register, null);
  const v = state?.values ?? {};
  const fe = state?.fieldErrors ?? {};
  return (
    <>
      <form action={action} className={s.form} noValidate>
        {next && <input type="hidden" name="next" value={next} />}
        {state?.error && (
          <p className="alert is-error" role="alert">
            {state.error}
          </p>
        )}
        <div className={s.row}>
          <div className="field">
            <label className="label" htmlFor="firstName">
              نام
            </label>
            <input
              id="firstName"
              name="firstName"
              autoComplete="given-name"
              className="input"
              defaultValue={v.firstName}
              aria-invalid={!!fe.firstName}
              required
            />
            <FieldError errors={fe.firstName} />
          </div>
          <div className="field">
            <label className="label" htmlFor="lastName">
              نام خانوادگی
            </label>
            <input
              id="lastName"
              name="lastName"
              autoComplete="family-name"
              className="input"
              defaultValue={v.lastName}
              aria-invalid={!!fe.lastName}
              required
            />
            <FieldError errors={fe.lastName} />
          </div>
        </div>
        <div className="field">
          <label className="label" htmlFor="email">
            ایمیل
          </label>
          <input
            id="email"
            name="email"
            type="email"
            dir="ltr"
            autoComplete="email"
            className="input"
            defaultValue={v.email}
            aria-invalid={!!fe.email}
            required
          />
          <FieldError errors={fe.email} />
        </div>
        <div className="field">
          <label className="label" htmlFor="password">
            رمز عبور
          </label>
          <input
            id="password"
            name="password"
            type="password"
            dir="ltr"
            autoComplete="new-password"
            className="input"
            aria-invalid={!!fe.password}
            aria-describedby="password-hint"
            required
          />
          <span id="password-hint" className="hint">
            دست‌کم ۸ نویسه
          </span>
          <FieldError errors={fe.password} />
        </div>
        <SubmitButton className="btn btn-primary btn-block" pendingText="در حال ساخت حساب…">
          ساخت حساب
        </SubmitButton>
      </form>
      <p className={s.switch}>
        قبلاً ثبت‌نام کرده‌اید؟{" "}
        <Link href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"}>وارد شوید</Link>
      </p>
    </>
  );
}
