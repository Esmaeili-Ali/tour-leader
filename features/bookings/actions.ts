"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { isProfileComplete, requireUser } from "@/lib/auth";
import type { FormState } from "@/lib/forms";
import { Prisma } from "@/generated/prisma/client";
import { calcTotal } from "./pricing";
import { canUserCancel } from "./status";

class BookingError extends Error {}

/**
 * Simulated payment + booking. Runs in one transaction that locks the tour row,
 * so concurrent requests cannot exceed maxCapacity. No real payment happens.
 */
export async function createBooking(_: FormState, formData: FormData): Promise<FormState> {
  const tourId = String(formData.get("tourId") ?? "");
  const user = await requireUser(`/tours/${tourId}`);
  if (user.role !== "USER") return { error: "رزرو تور فقط با حساب مسافر امکان‌پذیر است." };
  if (!isProfileComplete(user)) return { error: "پیش از رزرو، اطلاعات حساب خود را کامل کنید." };

  const selected = [...new Set(formData.getAll("service").filter((v): v is string => typeof v === "string"))].slice(0, 50);

  let bookingId: string;
  try {
    bookingId = await db.$transaction(async (tx) => {
      // Row lock: serializes bookings for this tour until the transaction ends.
      await tx.$queryRaw`SELECT id FROM "Tour" WHERE id = ${tourId} FOR UPDATE`;
      const tour = await tx.tour.findUnique({ where: { id: tourId }, include: { services: true } });
      if (!tour || tour.status !== "PUBLISHED") throw new BookingError("این تور برای رزرو در دسترس نیست.");
      if (tour.departureAt <= new Date()) throw new BookingError("زمان حرکت این تور گذشته است.");

      const mine = await tx.booking.findFirst({ where: { tourId, userId: user.id, status: "CONFIRMED" } });
      if (mine) throw new BookingError("شما قبلاً این تور را رزرو کرده‌اید.");

      const taken = await tx.booking.count({ where: { tourId, status: "CONFIRMED" } });
      if (taken >= tour.maxCapacity) throw new BookingError("ظرفیت این تور تکمیل شده است.");

      const chosen = tour.services.filter((s) => selected.includes(s.id));
      if (chosen.length !== selected.length) throw new BookingError("خدمات انتخاب‌شده تغییر کرده است. صفحه را دوباره باز کنید.");

      const booking = await tx.booking.create({
        data: {
          userId: user.id,
          tourId,
          basePrice: tour.basePrice,
          totalPrice: calcTotal(tour.basePrice, tour.services, selected),
          // Snapshot titles/prices so later tour edits never change this booking.
          services: { create: chosen.map((s) => ({ serviceId: s.id, title: s.title, price: s.price })) },
        },
      });
      return booking.id;
    });
  } catch (e) {
    if (e instanceof BookingError) return { error: e.message };
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")
      return { error: "شما قبلاً این تور را رزرو کرده‌اید." };
    throw e;
  }

  revalidatePath(`/tours/${tourId}`);
  redirect(`/bookings/${bookingId}?success=1`);
}

/** Users can cancel their own confirmed booking up to 5 days before departure. */
export async function cancelBooking(_: FormState, formData: FormData): Promise<FormState> {
  const bookingId = String(formData.get("bookingId") ?? "");
  const user = await requireUser(`/bookings/${bookingId}`);
  const booking = await db.booking.findFirst({
    where: { id: bookingId, userId: user.id },
    include: { tour: { select: { id: true, departureAt: true } } },
  });
  if (!booking) return { error: "رزرو پیدا نشد." };
  if (!canUserCancel(booking)) return { error: "این رزرو دیگر قابل لغو نیست (کمتر از ۵ روز تا حرکت)." };

  // Conditional update guards against a double submit racing with another change.
  await db.booking.updateMany({
    where: { id: booking.id, status: "CONFIRMED" },
    data: { status: "CANCELLED", cancelledAt: new Date() },
  });
  revalidatePath(`/bookings/${booking.id}`);
  revalidatePath(`/tours/${booking.tour.id}`);
  redirect(`/bookings/${booking.id}`);
}
