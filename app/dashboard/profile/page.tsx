import type { Metadata } from "next";
import { requireUser, safeNext } from "@/lib/auth";
import { ProfileForm } from "@/features/account/ProfileForm";

export const metadata: Metadata = { title: "ویرایش اطلاعات حساب" };

export default async function ProfilePage({ searchParams }: PageProps<"/dashboard/profile">) {
  const user = await requireUser("/dashboard/profile");
  const { next } = await searchParams;
  const back = typeof next === "string" ? safeNext(next, "") || undefined : undefined;

  return (
    <div className="container page" style={{ maxWidth: 720 }}>
      <div className="page-head">
        <div>
          <h1>اطلاعات حساب</h1>
          <p>
            {back
              ? "برای ادامه‌ی رزرو، این اطلاعات را کامل کنید. تورلیدر با همین مشخصات شما را ثبت می‌کند."
              : "این اطلاعات برای ثبت نام شما در تورها استفاده می‌شود."}
          </p>
        </div>
      </div>
      <div className="panel rise" style={{ padding: 24 }}>
        <ProfileForm
          next={back}
          defaults={{
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            phone: user.phone ?? "",
            birthDate: user.birthDate ? user.birthDate.toISOString().slice(0, 10) : "",
            gender: user.gender ?? "",
          }}
        />
      </div>
    </div>
  );
}
