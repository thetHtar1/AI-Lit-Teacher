import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20">
      <p className="text-sm font-bold uppercase tracking-[.10em] text-brand">Missing page</p>
      <h1 className="mt-2 font-display text-4xl font-bold text-ink">That page is not in the course</h1>
      <p className="mt-3 text-muted">Return to the course overview to pick up a module.</p>
      <Link href="/" className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-brand px-4 text-sm font-semibold text-white">
        Course overview
      </Link>
    </div>
  );
}
