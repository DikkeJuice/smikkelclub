"use server";

import { revalidatePath } from "next/cache";

import { createSupabaseServerClient } from "@/utils/supabase/server";
import { eventFormSchema, type EventFormValues } from "./schema";

export async function createEvent(values: EventFormValues) {
  const result = eventFormSchema.safeParse(values);

  if (!result.success) {
    throw new Error(
      result.error.errors[0]?.message ?? "Event validation failed.",
    );
  }

  const {
    title,
    date,
    location,
    maxCapacity,
    pricePerPerson,
    depositAmount,
    imageUrl,
    isPublished,
    menuItems,
  } = result.data;

  const supabase = await createSupabaseServerClient();

  const { error } = await supabase.from("events").insert({
    title,
    date: new Date(date).toISOString(),
    location,
    max_capacity: maxCapacity,
    price_per_person: pricePerPerson,
    deposit_amount: depositAmount,
    menu_items: menuItems,
    is_published: isPublished,
    image_url: imageUrl?.length ? imageUrl : null,
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/events");

  return { ok: true };
}

