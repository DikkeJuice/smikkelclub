import { CalendarDays, MapPin, Users } from "lucide-react";

import { EventForm } from "./event-form";
import { createSupabaseServerClient } from "@/utils/supabase/server";

type EventRecord = {
  id: string;
  title: string;
  date: string;
  location: string;
  max_capacity: number;
  price_per_person: number;
  deposit_amount: number;
  is_published: boolean;
  menu_items: { course: string; description: string }[] | null;
};

function formatDate(value: string) {
  try {
    return new Intl.DateTimeFormat("nl-NL", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

export default async function AdminEventsPage() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("events")
    .select(
      "id,title,date,location,max_capacity,price_per_person,deposit_amount,is_published,menu_items",
    )
    .order("date", { ascending: true });

  const events: EventRecord[] = data ?? [];

  return (
    <div className="min-h-screen bg-[#f9f5f1]">
      <div className="mx-auto flex max-w-wrap flex-col gap-10 px-6 py-12 lg:flex-row">
        <section className="flex-1 space-y-8">
          <header className="space-y-3">
            <p className="text-xs uppercase tracking-[0.4em] text-stone-500">
              De Smikkelclub · Admin
            </p>
            <h1 className="text-4xl font-semibold text-stone-900">
              Events & Reserveringen
            </h1>
            <p className="max-w-2xl text-base text-stone-600">
              Houd overzicht op komende dinners. Zodra betalingen via n8n
              binnen zijn, update je de booking status in Supabase.
            </p>
          </header>

          <div className="divide-y divide-stone-200 overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
            {events.length === 0 && (
              <p className="p-8 text-sm text-stone-500">
                Nog geen events. Voeg een nieuw diner toe rechts.
              </p>
            )}

            {events.map((event) => (
              <article
                key={event.id}
                className="flex flex-col gap-4 p-6 transition hover:bg-stone-50"
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-semibold text-stone-900">
                      {event.title}
                    </h2>
                    <p className="text-sm uppercase tracking-[0.3em] text-stone-400">
                      {event.is_published ? "PUBLISHED" : "DRAFT"}
                    </p>
                  </div>
                  <div className="text-right text-sm text-stone-600">
                    <div className="flex items-center justify-end gap-2">
                      <CalendarDays className="h-4 w-4" />
                      <span>{formatDate(event.date)}</span>
                    </div>
                    <div className="flex items-center justify-end gap-2">
                      <MapPin className="h-4 w-4" />
                      <span>{event.location}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 text-sm text-stone-600">
                  <span className="inline-flex items-center gap-2 rounded-full bg-stone-100 px-3 py-1">
                    <Users className="h-4 w-4" />
                    {event.max_capacity} couverts
                  </span>
                  <span className="inline-flex rounded-full bg-stone-100 px-3 py-1">
                    €{event.price_per_person.toFixed(0)} pp
                  </span>
                  <span className="inline-flex rounded-full bg-stone-100 px-3 py-1">
                    €{event.deposit_amount.toFixed(0)} aanbetaling
                  </span>
                </div>

                {event.menu_items?.length ? (
                  <ul className="space-y-1 text-sm text-stone-600">
                    {event.menu_items.map((item, index) => (
                      <li key={`${event.id}-${index}`}>
                        <span className="font-semibold text-stone-800">
                          {item.course}
                        </span>{" "}
                        — {item.description}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-stone-400">
                    Menu nog niet ingevuld.
                  </p>
                )}
              </article>
            ))}
          </div>
        </section>

        <aside className="w-full max-w-xl flex-1">
          <EventForm />
        </aside>
      </div>
    </div>
  );
}

