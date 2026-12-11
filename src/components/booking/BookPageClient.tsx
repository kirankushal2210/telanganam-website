"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import { BookingForm } from "@/components/booking/BookingForm";

export function BookPageClient() {
  const searchParams = useSearchParams();
  const service = searchParams.get("service") ?? "";
  const guests = searchParams.get("guests") ?? "";
  const style = searchParams.get("style") ?? "";
  // e.g. the artist picked on Book an artist
  const notes = searchParams.get("notes") ?? "";
  const dishesParam = searchParams.get("dishes") ?? "";
  const dishes = dishesParam
    ? dishesParam
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  return (
    <BookingForm
      defaultService={service}
      defaultGuests={guests}
      defaultServingStyle={style}
      defaultDishes={dishes}
      defaultNotes={notes}
      dishMode="chips"
    />
  );
}
