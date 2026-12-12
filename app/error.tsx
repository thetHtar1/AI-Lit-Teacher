"use client";

export default function AppError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-clay">Something went wrong</p>
      <h1 className="mt-2 font-serif text-4xl text-ink">The page could not be shown</h1>
      <p className="mt-3 text-ink-soft">
        If you just edited a course file, check that it is valid JSON. Otherwise try the page again.
      </p>
      <button type="button" className="btn-primary mt-6" onClick={() => reset()}>
        Try again
      </button>
    </div>
  );
}
