"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireUser, safeNext } from "@/lib/auth";
import { asciiDigits, invalid, valuesOf, type FormState } from "@/lib/forms";

const profileSchema = z.object({
  firstName: z.string().trim().min(2, { error: "نام را وارد کنید." }).max(50),
  lastName: z.string().trim().min(2, { error: "نام خانوادگی را وارد کنید." }).max(50),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email({ error: "ایمیل معتبر نیست." })),
  phone: z
    .string()
    .transform((v) => asciiDigits(v).replace(/[\s-]/g, ""))
    .pipe(z.string().regex(/^09\d{9}$/, { error: "شماره‌ی موبایل باید ۱۱ رقم و با ۰۹ شروع شود." })),
  birthDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, { error: "تاریخ تولد را انتخاب کنید." })
    .transform((v) => new Date(`${v}T00:00:00Z`))
    .refine((d) => !Number.isNaN(d.getTime()) && d.getUTCFullYear() >= 1900 && d < new Date(), {
      error: "تاریخ تولد معتبر نیست.",
    }),
  gender: z.enum(["MALE", "FEMALE"], { error: "جنسیت را انتخاب کنید." }),
});

export async function updateProfile(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser("/dashboard/profile");
  const parsed = profileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return invalid(parsed.error, formData);

  if (parsed.data.email !== user.email) {
    const taken = await db.user.findUnique({ where: { email: parsed.data.email }, select: { id: true } });
    if (taken) return { fieldErrors: { email: ["این ایمیل متعلق به حساب دیگری است."] }, values: valuesOf(formData) };
  }

  // Always the signed-in user's own row; the id never comes from the form.
  await db.user.update({ where: { id: user.id }, data: parsed.data });
  revalidatePath("/", "layout");
  redirect(safeNext(formData.get("next"), "/dashboard?saved=1"));
}
