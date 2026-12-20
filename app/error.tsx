"use client";

import Link from "next/link";
import { Icon } from "@/components/Icon";

// Route-level error boundary: shown instead of a blank page if a server error escapes.
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="container page" style={{ maxWidth: 560 }}>
      <div className="empty rise" role="alert">
        <Icon name="info" size={32} />
        <h1 style={{ fontSize: "1.5rem" }}>مشکلی پیش آمد</h1>
        <p>درخواست انجام نشد. دوباره تلاش کنید؛ اگر مشکل ادامه داشت، چند لحظه بعد برگردید.</p>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" className="btn btn-primary" onClick={reset}>
            تلاش دوباره
          </button>
          <Link href="/" className="btn btn-ghost">
            صفحه‌ی اصلی
          </Link>
        </div>
      </div>
    </div>
  );
}
