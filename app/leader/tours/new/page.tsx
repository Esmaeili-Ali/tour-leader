import type { Metadata } from "next";
import { requireLeader } from "@/lib/auth";
import { TourForm } from "@/features/tours/TourForm";
import { emptyTourDefaults } from "@/features/tours/tour-form-defaults";

export const metadata: Metadata = { title: "تور جدید" };

export default async function NewTourPage() {
  await requireLeader();
  return (
    <div className="container page" style={{ maxWidth: 880 }}>
      <div className="page-head">
        <div>
          <h1>تور جدید</h1>
          <p>هر تاریخ حرکت یک تور جداست. می‌توانید پیش‌نویس ذخیره کنید و بعداً منتشر کنید.</p>
        </div>
      </div>
      <TourForm defaults={emptyTourDefaults} />
    </div>
  );
}
