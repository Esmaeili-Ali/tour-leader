import Link from "next/link";
import { Icon } from "@/components/Icon";

export default function NotFound() {
  return (
    <div className="container page" style={{ maxWidth: 560 }}>
      <div className="empty rise">
        <Icon name="pin" size={32} />
        <h1 style={{ fontSize: "1.5rem" }}>این صفحه پیدا نشد</h1>
        <p>ممکن است تور حذف یا لغو شده باشد، یا نشانی را اشتباه وارد کرده باشید.</p>
        <Link href="/tours" className="btn btn-primary">
          دیدن تورهای پیش رو
        </Link>
      </div>
    </div>
  );
}
