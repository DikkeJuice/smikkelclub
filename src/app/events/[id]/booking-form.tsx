"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, ChevronLeft } from "lucide-react";

import { createBooking } from "@/app/actions";

type GuestData = {
  name: string;
  dietaryPreference: "Everything" | "Vegetarian";
  hasMedicalAllergy: boolean;
  allergyNotes: string;
};

export function BookingForm({
  eventId,
  depositAmount,
}: {
  eventId: string;
  depositAmount: number;
}) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [guestCount, setGuestCount] = useState(1);
  const [mainGuestName, setMainGuestName] = useState("");
  const [mainGuestEmail, setMainGuestEmail] = useState("");
  const [mainGuestPhone, setMainGuestPhone] = useState("");
  const [guests, setGuests] = useState<GuestData[]>([
    {
      name: "",
      dietaryPreference: "Everything",
      hasMedicalAllergy: false,
      allergyNotes: "",
    },
  ]);

  const updateGuest = (index: number, updates: Partial<GuestData>) => {
    const newGuests = [...guests];
    newGuests[index] = { ...newGuests[index], ...updates };
    setGuests(newGuests);
  };

  const handleGuestCountChange = (count: number) => {
    setGuestCount(count);
    const newGuests: GuestData[] = [];
    for (let i = 0; i < count; i++) {
      newGuests.push(
        guests[i] || {
          name: "",
          dietaryPreference: "Everything",
          hasMedicalAllergy: false,
          allergyNotes: "",
        },
      );
    }
    setGuests(newGuests);
  };

  const validateStep = (): boolean => {
    if (step === 1) {
      return guestCount >= 1 && guestCount <= 6;
    }
    if (step === 2) {
      return (
        mainGuestName.trim().length > 0 &&
        mainGuestEmail.trim().length > 0 &&
        mainGuestPhone.trim().length > 0
      );
    }
    if (step === 3) {
      return guests.every((g) => g.name.trim().length > 0);
    }
    return false;
  };

  const handleNext = () => {
    if (validateStep() && step < 4) {
      setStep(step + 1);
      setError(null);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
      setError(null);
    }
  };

  const handleSubmit = () => {
    if (!validateStep()) {
      setError("Vul alle verplichte velden in.");
      return;
    }

    setError(null);
    startTransition(async () => {
      try {
        const result = await createBooking({
          eventId,
          mainGuestName,
          mainGuestEmail,
          mainGuestPhone,
          guests: guests.map((g) => ({
            fullName: g.name,
            dietaryPreference: g.dietaryPreference,
            allergyNotes: g.hasMedicalAllergy ? g.allergyNotes : null,
          })),
        });

        if (result.error) {
          setError(result.error);
        } else {
          router.push(`/success/${result.bookingId}`);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Er ging iets mis. Probeer opnieuw.",
        );
      }
    });
  };

  return (
    <div className="rounded-3xl border border-stone-200 bg-white p-8 shadow-sm">
      <div className="mb-8">
        <h2 className="mb-2 font-serif text-3xl font-bold text-stone-900">
          Reserveren
        </h2>
        <p className="text-sm text-stone-600">
          Stap {step} van 4 · Aanbetaling: €{depositAmount.toFixed(0)}
        </p>
      </div>

      {/* Step 1: Guest Count */}
      {step === 1 && (
        <div className="space-y-6">
          <div>
            <label className="mb-3 block text-sm font-medium text-stone-900">
              Aantal personen
            </label>
            <div className="grid grid-cols-3 gap-3 md:grid-cols-6">
              {[1, 2, 3, 4, 5, 6].map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    handleGuestCountChange(count);
                  }}
                  className={`cursor-pointer rounded-xl border px-4 py-3 text-center font-medium transition-all ${
                    guestCount === count
                      ? "border-stone-900 bg-stone-900 text-white shadow-md"
                      : "border-stone-200 bg-white text-stone-900 hover:border-stone-400 hover:bg-stone-50"
                  }`}
                >
                  {count}
                </button>
              ))}
            </div>
            {guestCount > 0 && (
              <p className="mt-3 text-sm text-stone-600">
                {guestCount} {guestCount === 1 ? "persoon" : "personen"} geselecteerd
              </p>
            )}
          </div>
        </div>
      )}

      {/* Step 2: Main Booker Info */}
      {step === 2 && (
        <div className="space-y-6">
          <div>
            <label className="mb-2 block text-sm font-medium text-stone-900">
              Naam *
            </label>
            <input
              type="text"
              value={mainGuestName}
              onChange={(e) => setMainGuestName(e.target.value)}
              className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm focus:border-stone-900 focus:outline-none"
              placeholder="Jouw volledige naam"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-stone-900">
              E-mail *
            </label>
            <input
              type="email"
              value={mainGuestEmail}
              onChange={(e) => setMainGuestEmail(e.target.value)}
              className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm focus:border-stone-900 focus:outline-none"
              placeholder="jouw@email.nl"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-stone-900">
              Telefoon *
            </label>
            <input
              type="tel"
              value={mainGuestPhone}
              onChange={(e) => setMainGuestPhone(e.target.value)}
              className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm focus:border-stone-900 focus:outline-none"
              placeholder="06 12345678"
            />
          </div>
        </div>
      )}

      {/* Step 3: Guest Details */}
      {step === 3 && (
        <div className="space-y-8">
          {guests.map((guest, index) => (
            <div
              key={index}
              className="rounded-2xl border border-stone-200 bg-stone-50 p-6"
            >
              <h3 className="mb-4 font-serif text-xl font-bold text-stone-900">
                Persoon {index + 1}
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-stone-900">
                    Naam *
                  </label>
                  <input
                    type="text"
                    value={guest.name}
                    onChange={(e) =>
                      updateGuest(index, { name: e.target.value })
                    }
                    className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm focus:border-stone-900 focus:outline-none"
                    placeholder="Volledige naam"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-stone-900">
                    Dieetvoorkeur
                  </label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        checked={guest.dietaryPreference === "Everything"}
                        onChange={() =>
                          updateGuest(index, { dietaryPreference: "Everything" })
                        }
                        className="h-4 w-4 border-stone-300 text-stone-900 focus:ring-stone-900"
                      />
                      <span className="text-sm text-stone-700">Alleseter</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        checked={guest.dietaryPreference === "Vegetarian"}
                        onChange={() =>
                          updateGuest(index, { dietaryPreference: "Vegetarian" })
                        }
                        className="h-4 w-4 border-stone-300 text-stone-900 focus:ring-stone-900"
                      />
                      <span className="text-sm text-stone-700">
                        Vegetariër
                      </span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={guest.hasMedicalAllergy}
                      onChange={(e) =>
                        updateGuest(index, {
                          hasMedicalAllergy: e.target.checked,
                          allergyNotes: e.target.checked
                            ? guest.allergyNotes
                            : "",
                        })
                      }
                      className="h-4 w-4 rounded border-stone-300 text-stone-900 focus:ring-stone-900"
                    />
                    <span className="text-sm font-medium text-stone-900">
                      Heeft een <em>medische</em> allergie?
                    </span>
                  </label>

                  {guest.hasMedicalAllergy && (
                    <div className="mt-3">
                      <textarea
                        value={guest.allergyNotes}
                        onChange={(e) =>
                          updateGuest(index, { allergyNotes: e.target.value })
                        }
                        rows={3}
                        className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm focus:border-stone-900 focus:outline-none"
                        placeholder="Welke allergie? (Let op: Vegan is niet mogelijk)"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Step 4: Submit */}
      {step === 4 && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-stone-200 bg-stone-50 p-6">
            <h3 className="mb-4 font-serif text-xl font-bold text-stone-900">
              Bevestiging
            </h3>
            <div className="space-y-2 text-sm text-stone-600">
              <p>
                <strong className="text-stone-900">Hoofdreservering:</strong>{" "}
                {mainGuestName}
              </p>
              <p>
                <strong className="text-stone-900">Aantal personen:</strong>{" "}
                {guestCount}
              </p>
              <p>
                <strong className="text-stone-900">Aanbetaling:</strong> €
                {depositAmount.toFixed(0)}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <p className="font-medium">No-nonsense refund beleid:</p>
            <p className="mt-1">Annuleren kan per mail.</p>
          </div>
        </div>
      )}

      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          {error}
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="mt-8 flex items-center justify-between gap-4">
        {step > 1 && (
          <button
            type="button"
            onClick={handleBack}
            disabled={isPending}
            className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-6 py-3 text-sm font-medium text-stone-900 transition hover:border-stone-400 disabled:opacity-50"
          >
            <ChevronLeft className="h-4 w-4" />
            Terug
          </button>
        )}

        <div className="ml-auto">
          {step < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              disabled={!validateStep() || isPending}
              className="flex items-center gap-2 rounded-xl bg-rose-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-rose-800 disabled:opacity-50"
            >
              Volgende
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isPending}
              className="rounded-xl bg-rose-900 px-8 py-3 text-sm font-medium text-white transition hover:bg-rose-800 disabled:opacity-50"
            >
              {isPending
                ? "Opslaan..."
                : `Reserveren (€${depositAmount.toFixed(0)} aanbetaling)`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

