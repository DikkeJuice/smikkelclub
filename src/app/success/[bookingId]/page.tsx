import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Mail } from "lucide-react";

import { createSupabaseServerClient } from "@/utils/supabase/server";

export default async function BookingSuccessPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const { bookingId } = await params;
  const supabase = await createSupabaseServerClient();

  const { data: booking } = await supabase
    .from("bookings")
    .select("id, main_guest_name, main_guest_email, status")
    .eq("id", bookingId)
    .single();

  if (!booking) {
    notFound();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-6 py-24">
      <div className="mx-auto max-w-2xl text-center">
        <div className="mb-8 flex justify-center">
          <div className="rounded-full bg-green-100 p-4">
            <CheckCircle2 className="h-12 w-12 text-green-600" />
          </div>
        </div>

        <h1 className="mb-4 font-serif text-4xl font-bold text-stone-900 md:text-5xl">
          Reservering Bevestigd
        </h1>

        <p className="mb-8 text-lg text-stone-600">
          Bedankt {booking.main_guest_name}! Je reservering is opgeslagen.
        </p>

        <div className="mx-auto max-w-md rounded-2xl border border-stone-200 bg-stone-50 p-6 text-left">
          <div className="mb-4 flex items-center gap-3">
            <Mail className="h-5 w-5 text-stone-600" />
            <h2 className="font-serif text-xl font-bold text-stone-900">
              Volgende Stappen
            </h2>
          </div>

          <div className="space-y-3 text-sm text-stone-600">
            <p>
              Je ontvangt binnenkort een e-mail op{" "}
              <strong className="text-stone-900">
                {booking.main_guest_email}
              </strong>{" "}
              met de betalingslink voor de aanbetaling.
            </p>
            <p>
              Na je eerste diner kun je je aansluiten bij de WhatsApp community
              voor updates over nieuwe events.
            </p>
          </div>
        </div>

        <div className="mt-12">
          <Link
            href="/"
            className="inline-block rounded-xl border border-stone-200 bg-white px-6 py-3 text-sm font-medium text-stone-900 transition hover:border-stone-400"
          >
            Terug naar Home
          </Link>
        </div>
      </div>
    </main>
  );
}

