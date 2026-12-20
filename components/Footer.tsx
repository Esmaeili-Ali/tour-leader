import Link from "next/link";
import s from "./Footer.module.scss";

export function Footer() {
  return (
    <footer className={s.footer}>
      <div className={`container ${s.inner}`}>
        <div className={s.about}>
          <strong className={s.brand}>همسفر</strong>
          <p>بستری برای پیدا کردن تورهای داخلی و رزرو مستقیم از تورلیدرها.</p>
        </div>
        <nav className={s.links} aria-label="پیوندهای پایین صفحه">
          <Link href="/tours">همه‌ی تورها</Link>
          <Link href="/register">ثبت‌نام مسافر</Link>
          <Link href="/login">ورود</Link>
        </nav>
        <p className={s.note}>
          این وب‌سایت یک پروژه‌ی دانشگاهی است. پرداخت‌ها شبیه‌سازی می‌شوند و هیچ تراکنش مالی واقعی انجام نمی‌شود.
          عکس‌ها از ویکی‌مدیا کامانز با مجوز کریتیو کامنز.
        </p>
      </div>
    </footer>
  );
}
