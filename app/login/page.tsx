import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser, safeNext } from "@/lib/auth";
import { AuthShell } from "@/features/auth/AuthShell";
import { LoginForm } from "@/features/auth/AuthForms";

export const metadata: Metadata = { title: "ورود" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
  const safe = typeof next === "string" ? safeNext(next, "") || undefined : undefined;
  const user = await getCurrentUser();
  if (user) redirect(safe ?? (user.role === "TOUR_LEADER" ? "/leader" : "/dashboard"));

  return (
    <AuthShell
      title="ورود به حساب"
      lead={safe?.startsWith("/tours/") ? "برای رزرو این تور ابتدا وارد شوید." : "خوش برگشتید. ادامه‌ی سفرتان را از همین‌جا پیگیری کنید."}
    >
      <LoginForm next={safe} />
    </AuthShell>
  );
}
