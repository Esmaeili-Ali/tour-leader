import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { logout } from "@/features/auth/actions";
import { Icon } from "./Icon";
import { NavLink } from "./NavLink";
import s from "./Header.module.scss";

export async function Header() {
  const user = await getCurrentUser();
  const isLeader = user?.role === "TOUR_LEADER";

  return (
    <header className={s.header}>
      <div className={`container ${s.bar}`}>
        <Link href="/" className={s.brand} aria-label="همسفر، صفحه‌ی اصلی">
          <span className={s.mark} aria-hidden="true" />
          همسفر
        </Link>

        <nav className={s.nav} aria-label="منوی اصلی">
          <NavLink href="/tours">تورها</NavLink>
          {user && !isLeader && <NavLink href="/dashboard">سفرهای من</NavLink>}
          {isLeader && <NavLink href="/leader">پنل تورلیدر</NavLink>}
        </nav>

        <div className={s.account}>
          {user ? (
            <>
              <Link href={isLeader ? "/leader" : "/dashboard"} className={s.user}>
                <Icon name="user" size={18} />
                <span className={s.userName}>
                  {user.firstName} {user.lastName}
                </span>
              </Link>
              <form action={logout}>
                <button type="submit" className="btn btn-quiet btn-sm" aria-label="خروج از حساب">
                  <Icon name="logout" size={18} />
                  <span className={s.hideSm}>خروج</span>
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-quiet btn-sm">
                ورود
              </Link>
              <Link href="/register" className="btn btn-ghost btn-sm">
                ثبت‌نام
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
