import Link from "next/link";
import { CalendarDays, MapPin } from "lucide-react";

import { createSupabaseServerClient } from "@/utils/supabase/server";

type PublishedEvent = {
  id: string;
  title: string;
  date: string;
  location: string;
  price_per_person: number;
  deposit_amount: number;
};

function formatEventDate(dateString: string) {
  try {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("nl-NL", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(date);
  } catch {
    return dateString;
  }
}

export default async function Home() {
  const supabase = await createSupabaseServerClient();
  const { data: events, error } = await supabase
    .from("events")
    .select("id,title,date,location,price_per_person,deposit_amount")
    .eq("is_published", true)
    .order("date", { ascending: true });

  if (error) {
    console.error("Error fetching events:", error);
  }

  const publishedEvents: PublishedEvent[] = events ?? [];

  return (
    <main className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="flex min-h-[70vh] items-center justify-center px-6 py-24">
        <div className="mx-auto max-w-wrap text-center">
          <p className="mb-4 text-xs uppercase tracking-[0.4em] text-stone-500">
            Rotterdam · Supper Club
          </p>
          <h1 className="mb-6 font-serif text-6xl font-bold leading-tight text-stone-900 md:text-7xl">
            De Smikkelclub
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-stone-600">
            Fine dining supper club & catering in Rotterdam.
          </p>
        </div>
      </section>

      {/* Events List */}
      <section className="border-t border-stone-200 bg-[#f9f5f1] px-6 py-24">
        <div className="mx-auto max-w-wrap">
          <h2 className="mb-12 font-serif text-4xl font-bold text-stone-900">
            Komende Events
          </h2>

          {publishedEvents.length === 0 ? (
            <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center">
              <p className="text-stone-600">
                Nieuwe data volgen snel via Instagram.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {publishedEvents.map((event) => (
                <Link
                  key={event.id}
                  href={`/events/${event.id}`}
                  className="group rounded-2xl border border-stone-200 bg-white p-6 transition hover:border-stone-900 hover:shadow-lg"
                >
                  <h3 className="mb-3 font-serif text-2xl font-bold text-stone-900">
                    {event.title}
                  </h3>

                  <div className="mb-4 space-y-2 text-sm text-stone-600">
                    <div className="flex items-center gap-2">
                      <CalendarDays className="h-4 w-4" />
                      <span>{formatEventDate(event.date)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      <span>{event.location}</span>
                    </div>
                  </div>

                  <div className="mb-4 text-sm text-stone-500">
                    €{event.price_per_person.toFixed(0)} p.p.
                  </div>

                  <div className="mt-4 rounded-xl bg-stone-900 px-4 py-2 text-center text-sm font-medium text-white transition group-hover:bg-stone-700">
                    Bekijk Menu
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
