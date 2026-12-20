import Image from "next/image";
import s from "./AuthShell.module.scss";

/** Split layout for login/register: form on the start side, a destination photo on the end side. */
export function AuthShell({ title, lead, children }: { title: string; lead: string; children: React.ReactNode }) {
  return (
    <div className={s.wrap}>
      <section className={s.formSide}>
        <div className={`${s.inner} rise`}>
          <h1>{title}</h1>
          <p className={s.lead}>{lead}</p>
          {children}
        </div>
      </section>
      <div className={s.photo} aria-hidden="true">
        <Image src="/tours/kandovan.jpg" alt="" fill sizes="50vw" priority />
        <p className={s.caption}>روستای صخره‌ای کندوان، آذربایجان شرقی</p>
      </div>
    </div>
  );
}
