"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { endSession, safeNext, startSession } from "@/lib/auth";
import { invalid, valuesOf, type FormState } from "@/lib/forms";

const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "ایمیل معتبر نیست." }));

const loginSchema = z.object({
  email,
  password: z.string().min(1, { error: "رمز عبور را وارد کنید." }),
});

const registerSchema = z.object({
  firstName: z.string().trim().min(2, { error: "نام را وارد کنید." }).max(50),
  lastName: z.string().trim().min(2, { error: "نام خانوادگی را وارد کنید." }).max(50),
  email,
  password: z
    .string()
    .min(8, { error: "رمز عبور باید دست‌کم ۸ نویسه باشد." })
    .max(72, { error: "رمز عبور طولانی‌تر از حد مجاز است." }),
});

export async function login(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return invalid(parsed.error, formData);

  const user = await db.user.findUnique({ where: { email: parsed.data.email } });
  const ok = user && (await bcrypt.compare(parsed.data.password, user.passwordHash));
  if (!ok) return { error: "ایمیل یا رمز عبور درست نیست.", values: valuesOf(formData) };

  await startSession(user.id);
  redirect(safeNext(formData.get("next"), user.role === "TOUR_LEADER" ? "/leader" : "/dashboard"));
}

export async function register(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return invalid(parsed.error, formData);

  const exists = await db.user.findUnique({ where: { email: parsed.data.email }, select: { id: true } });
  if (exists) {
    return {
      fieldErrors: { email: ["با این ایمیل قبلاً حساب ساخته شده است. وارد شوید."] },
      values: valuesOf(formData),
    };
  }

  const { password, ...profile } = parsed.data;
  // New accounts are always USER; TOUR_LEADER is assigned directly in the database.
  const user = await db.user.create({
    data: { ...profile, passwordHash: await bcrypt.hash(password, 10) },
  });

  await startSession(user.id);
  redirect(safeNext(formData.get("next"), "/dashboard"));
}

export async function logout() {
  await endSession();
  redirect("/");
}
