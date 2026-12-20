"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireLeader } from "@/lib/auth";
import { fromLocalInput } from "@/lib/format";
import { asciiDigits, invalid, valuesOf, type FormState } from "@/lib/forms";
import { TOUR_IMAGE_SRCS } from "./images";

const int = (msg: string) =>
  z
    .string()
    .transform((v) => Number(asciiDigits(v).replace(/[^\d]/g, "") || NaN))
    .pipe(z.number({ error: msg }).int().min(0, { error: msg }).max(2_000_000_000, { error: msg }));

const text = (min: number, max: number, msg: string) => z.string().trim().min(min, { error: msg }).max(max);

const tourSchema = z
  .object({
    title: text(4, 120, "عنوان تور را بنویسید (دست‌کم ۴ نویسه)."),
    description: text(20, 4000, "توضیح تور باید دست‌کم ۲۰ نویسه باشد."),
    origin: text(2, 60, "مبدأ را بنویسید."),
    destination: text(2, 60, "مقصد اصلی را بنویسید."),
    stops: z
      .string()
      .max(400)
      .transform((v) =>
        v
          .split(/[،,]/)
          .map((x) => x.trim())
          .filter(Boolean)
          .slice(0, 10),
      ),
    departureAt: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, { error: "تاریخ و ساعت حرکت را انتخاب کنید." }),
    returnAt: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, { error: "تاریخ و ساعت بازگشت را انتخاب کنید." }),
    transportation: text(2, 200, "وسیله‌ی حمل‌ونقل را بنویسید."),
    minCapacity: int("حداقل ظرفیت را به عدد وارد کنید.").pipe(z.number().min(1, { error: "حداقل ظرفیت دست‌کم ۱ نفر است." })),
    maxCapacity: int("حداکثر ظرفیت را به عدد وارد کنید.").pipe(z.number().max(500, { error: "حداکثر ظرفیت ۵۰۰ نفر است." })),
    basePrice: int("قیمت پایه را به تومان وارد کنید."),
    requirements: z.string().trim().max(4000),
    visibility: z.enum(["PUBLIC", "PRIVATE"]),
    coverImage: z.string().refine((v) => TOUR_IMAGE_SRCS.includes(v), { error: "یک تصویر کاور انتخاب کنید." }),
  })
  .transform((t) => ({ ...t, departureAt: fromLocalInput(t.departureAt), returnAt: fromLocalInput(t.returnAt) }))
  .superRefine((t, ctx) => {
    if (t.maxCapacity < t.minCapacity)
      ctx.addIssue({ code: "custom", path: ["maxCapacity"], message: "حداکثر ظرفیت نباید از حداقل کمتر باشد." });
    if (t.returnAt <= t.departureAt)
      ctx.addIssue({ code: "custom", path: ["returnAt"], message: "بازگشت باید بعد از حرکت باشد." });
  });

class CapacityError extends Error {
  constructor(readonly active: number) {
    super("capacity below active bookings");
  }
}

const daySchema = z.object({ title: text(2, 120, "عنوان روز را بنویسید."), description: z.string().trim().max(1000) });
const serviceSchema = z.object({
  id: z.string().max(40).optional(),
  title: text(2, 120, "عنوان خدمت را بنویسید."),
  description: z.string().trim().max(300),
  price: int("قیمت خدمت را به تومان وارد کنید."),
});

/** Collects repeated rows like `days.0.title`, `services.2.price` in their submitted order. */
function rows(formData: FormData, prefix: string) {
  const byIndex = new Map<number, Record<string, string>>();
  for (const [key, value] of formData) {
    const m = key.match(new RegExp(`^${prefix}\\.(\\d+)\\.(\\w+)$`));
    if (!m || typeof value !== "string") continue;
    const i = Number(m[1]);
    byIndex.set(i, { ...byIndex.get(i), [m[2]]: value });
  }
  return [...byIndex.entries()].sort(([a], [b]) => a - b).map(([, v]) => v);
}

/** Create or update a tour owned by the signed-in leader. `intent=publish` also publishes it. */
export async function saveTour(_: FormState, formData: FormData): Promise<FormState> {
  const leader = await requireLeader();
  const tourId = String(formData.get("tourId") ?? "") || undefined;
  const publish = formData.get("intent") === "publish";

  const parsed = tourSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return invalid(parsed.error, formData);
  const data = parsed.data;

  // Ignore fully empty rows the leader added but did not fill.
  const dayRows = rows(formData, "days").filter((d) => d.title?.trim() || d.description?.trim());
  const serviceRows = rows(formData, "services").filter((s) => s.title?.trim() || s.price?.trim());
  const days = z.array(daySchema).max(30).safeParse(dayRows);
  const services = z.array(serviceSchema).max(20).safeParse(serviceRows);
  if (!days.success || !services.success) {
    return {
      error: !days.success ? "برنامه‌ی روزها را کامل کنید." : "عنوان و قیمت هر خدمت اختیاری را کامل کنید.",
      values: valuesOf(formData),
    };
  }

  const existing = tourId
    ? await db.tour.findFirst({
        where: { id: tourId, leaderId: leader.id }, // ownership check
        include: { _count: { select: { bookings: { where: { status: "CONFIRMED" } } } }, services: true },
      })
    : null;
  if (tourId && !existing) return { error: "این تور پیدا نشد یا متعلق به شما نیست." };
  if (existing?.status === "CANCELLED") return { error: "تور لغوشده قابل ویرایش نیست." };

  const fieldErrors: Record<string, string[]> = {};
  const departureChanged = !existing || existing.departureAt.getTime() !== data.departureAt.getTime();
  if (departureChanged && data.departureAt <= new Date()) fieldErrors.departureAt = ["زمان حرکت باید در آینده باشد."];
  if (existing && data.maxCapacity < existing._count.bookings)
    fieldErrors.maxCapacity = [`${existing._count.bookings} نفر رزرو کرده‌اند؛ حداکثر ظرفیت نمی‌تواند کمتر باشد.`];
  if (Object.keys(fieldErrors).length)
    return { error: "لطفاً موارد مشخص‌شده را اصلاح کنید.", fieldErrors, values: valuesOf(formData) };

  const tourData = { ...data, itinerary: days.data };
  const status = publish ? "PUBLISHED" : (existing?.status ?? "DRAFT");

  let id: string;
  try {
  id = await db.$transaction(async (tx) => {
    if (!existing) {
      const created = await tx.tour.create({
        data: {
          ...tourData,
          status,
          leaderId: leader.id,
          services: { create: services.data.map(({ title, description, price }) => ({ title, description: description || null, price })) },
        },
      });
      return created.id;
    }

    // Same row lock as createBooking, so a capacity cut can't race an in-flight booking.
    await tx.$queryRaw`SELECT id FROM "Tour" WHERE id = ${existing.id} FOR UPDATE`;
    const active = await tx.booking.count({ where: { tourId: existing.id, status: "CONFIRMED" } });
    if (data.maxCapacity < active) throw new CapacityError(active);

    await tx.tour.update({ where: { id: existing.id }, data: { ...tourData, status } });
    // Services: update kept ones (only ids that belong to this tour), create new, delete removed.
    // Existing bookings keep their own price/title snapshot, so this never changes them.
    const ownIds = new Set(existing.services.map((s) => s.id));
    const kept = services.data.filter((s) => s.id && ownIds.has(s.id));
    await tx.tourOptionalService.deleteMany({
      where: { tourId: existing.id, id: { notIn: kept.map((s) => s.id!) } },
    });
    for (const s of kept)
      await tx.tourOptionalService.update({
        where: { id: s.id },
        data: { title: s.title, description: s.description || null, price: s.price },
      });
    const fresh = services.data.filter((s) => !(s.id && ownIds.has(s.id)));
    if (fresh.length)
      await tx.tourOptionalService.createMany({
        data: fresh.map((s) => ({ tourId: existing.id, title: s.title, description: s.description || null, price: s.price })),
      });
    return existing.id;
  });
  } catch (e) {
    if (!(e instanceof CapacityError)) throw e;
    return {
      fieldErrors: { maxCapacity: [`${e.active} نفر رزرو کرده‌اند؛ حداکثر ظرفیت نمی‌تواند کمتر باشد.`] },
      values: valuesOf(formData),
    };
  }

  revalidatePath("/", "layout");
  redirect(`/leader?saved=${publish ? "published" : "saved"}&tour=${id}`);
}

export async function publishTour(_: FormState, formData: FormData): Promise<FormState> {
  const leader = await requireLeader();
  const tourId = String(formData.get("tourId") ?? "");
  const tour = await db.tour.findFirst({ where: { id: tourId, leaderId: leader.id } });
  if (!tour) return { error: "این تور پیدا نشد یا متعلق به شما نیست." };
  if (tour.status !== "DRAFT") return { error: "فقط پیش‌نویس‌ها منتشر می‌شوند." };
  if (tour.departureAt <= new Date()) return { error: "زمان حرکت گذشته است؛ ابتدا تاریخ را ویرایش کنید." };

  await db.tour.update({ where: { id: tour.id }, data: { status: "PUBLISHED" } });
  revalidatePath("/", "layout");
  redirect(`/leader?saved=published&tour=${tour.id}`);
}

/** Cancels the leader's own tour and every active booking on it, atomically. */
export async function cancelTour(_: FormState, formData: FormData): Promise<FormState> {
  const leader = await requireLeader();
  const tourId = String(formData.get("tourId") ?? "");
  const tour = await db.tour.findFirst({ where: { id: tourId, leaderId: leader.id } });
  if (!tour) return { error: "این تور پیدا نشد یا متعلق به شما نیست." };
  if (tour.status === "CANCELLED") return { error: "این تور قبلاً لغو شده است." };
  if (tour.departureAt <= new Date()) return { error: "تور حرکت کرده و دیگر قابل لغو نیست." };

  const now = new Date();
  await db.$transaction([
    db.tour.update({ where: { id: tour.id }, data: { status: "CANCELLED" } }),
    db.booking.updateMany({
      where: { tourId: tour.id, status: "CONFIRMED" },
      data: { status: "CANCELLED", cancelledAt: now },
    }),
  ]);
  revalidatePath("/", "layout");
  redirect(`/leader/tours/${tour.id}`);
}
