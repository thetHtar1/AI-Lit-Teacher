"use client";

export default function AppError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-20">
      <p className="text-sm font-bold uppercase tracking-[.10em] text-rose-800">Something went wrong</p>
      <h1 className="mt-2 font-display text-4xl font-bold text-ink">The page could not be shown</h1>
      <p className="mt-3 text-muted">Try the page again. Your course progress in this browser is unchanged.</p>
      <button type="button" className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-brand px-4 text-sm font-semibold text-white" onClick={() => reset()}>
        Try again
      </button>
    </div>
  );
}
