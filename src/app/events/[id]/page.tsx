import { notFound } from "next/navigation";
import { CalendarDays, MapPin, Euro } from "lucide-react";

import { createSupabaseServerClient } from "@/utils/supabase/server";
import { BookingForm } from "./booking-form";

type MenuItem = {
  course: string;
  description: string;
};

type EventDetail = {
  id: string;
  title: string;
  date: string;
  location: string;
  price_per_person: number;
  deposit_amount: number;
  menu_items: MenuItem[] | null;
  image_url: string | null;
};

function formatEventDate(dateString: string) {
  try {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("nl-NL", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  } catch {
    return dateString;
  }
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();

  const { data: event, error } = await supabase
    .from("events")
    .select("*")
    .eq("id", id)
    .eq("is_published", true)
    .single();

  if (error || !event) {
    notFound();
  }

  const eventDetail: EventDetail = {
    id: event.id,
    title: event.title,
    date: event.date,
    location: event.location,
    price_per_person: event.price_per_person,
    deposit_amount: event.deposit_amount,
    menu_items: event.menu_items,
    image_url: event.image_url,
  };

  return (
    <main className="min-h-screen bg-white">
      {/* Header */}
      <section className="border-b border-stone-200 px-6 py-16">
        <div className="mx-auto max-w-wrap">
          <h1 className="mb-4 font-serif text-5xl font-bold text-stone-900 md:text-6xl">
            {eventDetail.title}
          </h1>

          <div className="mt-8 space-y-3 text-stone-600">
            <div className="flex items-center gap-3">
              <CalendarDays className="h-5 w-5" />
              <span>{formatEventDate(eventDetail.date)}</span>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="h-5 w-5" />
              <span>{eventDetail.location}</span>
            </div>
            <div className="flex items-center gap-3">
              <Euro className="h-5 w-5" />
              <span>
                €{eventDetail.price_per_person.toFixed(0)} per persoon
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Menu Section */}
      {eventDetail.menu_items && eventDetail.menu_items.length > 0 && (
        <section className="border-b border-stone-200 px-6 py-16">
          <div className="mx-auto max-w-3xl">
            <h2 className="mb-12 font-serif text-3xl font-bold text-stone-900">
              Menu
            </h2>

            <div className="space-y-8">
              {eventDetail.menu_items.map((item, index) => (
                <div key={index}>
                  <h3 className="mb-2 font-serif text-xl font-bold text-stone-900">
                    {item.course}
                  </h3>
                  <p className="font-sans text-stone-600 italic">
                    {item.description}
                  </p>
                  {index < eventDetail.menu_items!.length - 1 && (
                    <hr className="mt-8 border-stone-200" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Booking Form */}
      <section className="px-6 py-16">
        <div className="mx-auto max-w-2xl">
          <BookingForm
            eventId={eventDetail.id}
            depositAmount={eventDetail.deposit_amount}
          />
        </div>
      </section>
    </main>
  );
}

