"use server";

import { revalidatePath } from "next/cache";

import { createSupabaseServerClient } from "@/utils/supabase/server";

type CreateBookingInput = {
  eventId: string;
  mainGuestName: string;
  mainGuestEmail: string;
  mainGuestPhone: string;
  guests: {
    fullName: string;
    dietaryPreference: "Everything" | "Vegetarian";
    allergyNotes: string | null;
  }[];
};

export async function createBooking(input: CreateBookingInput) {
  const supabase = await createSupabaseServerClient();

  // Create booking
  const { data: booking, error: bookingError } = await supabase
    .from("bookings")
    .insert({
      event_id: input.eventId,
      main_guest_name: input.mainGuestName,
      main_guest_email: input.mainGuestEmail,
      main_guest_phone: input.mainGuestPhone,
      status: "pending_payment",
    })
    .select()
    .single();

  if (bookingError || !booking) {
    return {
      error: bookingError?.message ?? "Kon reservering niet aanmaken.",
      bookingId: null,
    };
  }

  // Create guests
  const guestsData = input.guests.map((guest) => ({
    booking_id: booking.id,
    full_name: guest.fullName,
    dietary_preference: guest.dietaryPreference,
    allergy_notes: guest.allergyNotes,
  }));

  const { error: guestsError } = await supabase
    .from("guests")
    .insert(guestsData);

  if (guestsError) {
    // Rollback: delete the booking if guests creation fails
    await supabase.from("bookings").delete().eq("id", booking.id);

    return {
      error: guestsError.message ?? "Kon gasten niet toevoegen.",
      bookingId: null,
    };
  }

  // Trigger n8n webhook if configured
  const n8nWebhookUrl = process.env.N8N_BOOKING_WEBHOOK;
  if (n8nWebhookUrl) {
    try {
      await fetch(n8nWebhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          booking: {
            id: booking.id,
            event_id: booking.event_id,
            main_guest_name: booking.main_guest_name,
            main_guest_email: booking.main_guest_email,
            main_guest_phone: booking.main_guest_phone,
            status: booking.status,
            created_at: booking.created_at,
          },
          guests: guestsData,
        }),
      });
    } catch (webhookError) {
      // Log error but don't fail the request - booking is already saved
      console.error("Failed to trigger n8n webhook:", webhookError);
    }
  }

  revalidatePath("/events/[id]", "page");

  return {
    error: null,
    bookingId: booking.id,
  };
}

