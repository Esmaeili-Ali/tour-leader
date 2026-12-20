import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireLeader } from "@/lib/auth";
import { TourForm } from "@/features/tours/TourForm";
import { tourToDefaults } from "@/features/tours/tour-form-defaults";

export const metadata: Metadata = { title: "ویرایش تور" };

export default async function EditTourPage({ params }: PageProps<"/leader/tours/[id]/edit">) {
  const leader = await requireLeader();
  const { id } = await params;
  // Ownership: another leader's tour is simply "not found".
  const tour = await db.tour.findFirst({
    where: { id, leaderId: leader.id },
    include: { services: { orderBy: { price: "asc" } } },
  });
  if (!tour) notFound();
  if (tour.status === "CANCELLED") redirect(`/leader/tours/${tour.id}`);

  return (
    <div className="container page" style={{ maxWidth: 880 }}>
      <div className="page-head">
        <div>
          <h1>ویرایش تور</h1>
          <p>{tour.title}</p>
        </div>
      </div>
      <TourForm tourId={tour.id} status={tour.status} defaults={tourToDefaults(tour)} />
    </div>
  );
}
