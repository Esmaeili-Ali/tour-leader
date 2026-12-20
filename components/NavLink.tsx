"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import s from "./Header.module.scss";

export function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link href={href} className={s.link} aria-current={active ? "page" : undefined}>
      {children}
    </Link>
  );
}
