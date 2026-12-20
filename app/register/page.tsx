import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser, safeNext } from "@/lib/auth";
import { AuthShell } from "@/features/auth/AuthShell";
import { RegisterForm } from "@/features/auth/AuthForms";

export const metadata: Metadata = { title: "ثبت‌نام" };

export default async function RegisterPage({ searchParams }: PageProps<"/register">) {
  const { next } = await searchParams;
  const safe = typeof next === "string" ? safeNext(next, "") || undefined : undefined;
  if (await getCurrentUser()) redirect(safe ?? "/dashboard");

  return (
    <AuthShell title="ساخت حساب مسافر" lead="با یک حساب، تورها را رزرو کنید و همه‌ی سفرهایتان را یک‌جا ببینید.">
      <RegisterForm next={safe} />
    </AuthShell>
  );
}
