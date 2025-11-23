import { ImageGallery } from "./image-gallery";

export default function AdminImagesPage() {
  return (
    <div className="min-h-screen bg-[#f9f5f1]">
      <div className="mx-auto max-w-wrap px-6 py-12">
        <header className="mb-8 space-y-3">
          <p className="text-xs uppercase tracking-[0.4em] text-stone-500">
            De Smikkelclub · Admin
          </p>
          <h1 className="font-serif text-4xl font-semibold text-stone-900">
            Beeldbank
          </h1>
          <p className="max-w-2xl text-base text-stone-600">
            Upload en beheer afbeeldingen voor menu&apos;s en social media. Klik op
            een afbeelding om de URL te kopiëren.
          </p>
        </header>

        <ImageGallery />
      </div>
    </div>
  );
}

