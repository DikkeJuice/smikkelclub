"use client";

import { useState, useTransition } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";

import { createEvent } from "./actions";
import { eventFormSchema, type EventFormValues } from "./schema";

const defaultValues: EventFormValues = {
  title: "",
  date: "",
  location: "Honkbalclub Neptunus",
  maxCapacity: 30,
  pricePerPerson: 100,
  depositAmount: 50,
  imageUrl: "",
  isPublished: false,
  menuItems: [
    {
      course: "",
      description: "",
    },
  ],
};

export function EventForm() {
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues,
  });

  const { control, register, handleSubmit, reset } = form;

  const { fields, append, remove } = useFieldArray({
    control,
    name: "menuItems",
  });

  const onSubmit = (values: EventFormValues) => {
    setMessage(null);
    startTransition(async () => {
      try {
        await createEvent(values);
        reset(defaultValues);
        setMessage("Event opgeslagen.");
      } catch (error) {
        setMessage(
          error instanceof Error ? error.message : "Kon event niet opslaan.",
        );
      }
    });
  };

  return (
    <div className="rounded-3xl border border-stone-200 bg-white/90 p-6 shadow-sm backdrop-blur">
      <div className="space-y-1">
        <h2 className="text-2xl font-semibold">Nieuw Event</h2>
        <p className="text-sm text-stone-500">
          Publiceer alleen wanneer het menu en de pricing kloppen. Betalingen
          lopen via n8n.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-6">
        <div className="space-y-1.5">
          <label className="text-sm font-medium tracking-wide">Titel</label>
          <input
            {...register("title")}
            className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm focus:border-stone-900 focus:outline-none"
            placeholder="Edition November"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-sm font-medium tracking-wide">
              Datum & tijd
            </label>
            <input
              type="datetime-local"
              {...register("date")}
              className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm focus:border-stone-900 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium tracking-wide">Locatie</label>
            <input
              {...register("location")}
              className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm focus:border-stone-900 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-1.5">
            <label className="text-sm font-medium tracking-wide">
              Capaciteit
            </label>
            <input
              type="number"
              {...register("maxCapacity", { valueAsNumber: true })}
              className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm focus:border-stone-900 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium tracking-wide">
              Prijs pp (€)
            </label>
            <input
              type="number"
              step="0.01"
              {...register("pricePerPerson", { valueAsNumber: true })}
              className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm focus:border-stone-900 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium tracking-wide">
              Aanbetaling (€)
            </label>
            <input
              type="number"
              step="0.01"
              {...register("depositAmount", { valueAsNumber: true })}
              className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm focus:border-stone-900 focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium tracking-wide">
            Menu afbeelding (optioneel)
          </label>
          <input
            {...register("imageUrl")}
            className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm focus:border-stone-900 focus:outline-none"
            placeholder="https://images..."
          />
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium tracking-wide">Menu items</p>
              <p className="text-xs text-stone-500">
                Voeg voor elke gang een korte beschrijving toe.
              </p>
            </div>

            <button
              type="button"
              onClick={() => append({ course: "", description: "" })}
              className="inline-flex items-center gap-1 rounded-full border border-stone-200 px-3 py-1 text-xs uppercase tracking-wider text-stone-600 hover:border-stone-900"
            >
              <Plus className="h-3 w-3" />
              Item
            </button>
          </div>

          <div className="space-y-4">
            {fields.map((field, index) => (
              <div
                key={field.id}
                className="rounded-2xl border border-stone-100 p-4 shadow-sm"
              >
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.2em] text-stone-400">
                  Gang {index + 1}
                  {fields.length > 1 && (
                    <button
                      type="button"
                      onClick={() => remove(index)}
                      className="text-stone-400 transition hover:text-stone-900"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <div className="mt-3 space-y-2">
                  <input
                    {...register(`menuItems.${index}.course`)}
                    placeholder="Naam"
                    className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
                  />
                  <textarea
                    {...register(`menuItems.${index}.description`)}
                    placeholder="Beschrijving"
                    rows={2}
                    className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            {...register("isPublished")}
            className="h-4 w-4 rounded border border-stone-300 text-stone-900 focus:ring-stone-900"
          />
          <span className="text-sm text-stone-600">
            Event zichtbaar op de website
          </span>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-2xl bg-stone-900 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-stone-700 disabled:opacity-50"
        >
          {isPending ? "Opslaan..." : "Event opslaan"}
        </button>

        {message && (
          <p className="text-center text-sm text-stone-500">{message}</p>
        )}
      </form>
    </div>
  );
}

