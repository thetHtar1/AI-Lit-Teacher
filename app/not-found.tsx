import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-pine">Missing page</p>
      <h1 className="mt-2 font-serif text-4xl text-ink">That page is not in the toolkit</h1>
      <p className="mt-3 text-ink-soft">The module or scenario may have been renamed in the JSON files.</p>
      <Link href="/" className="btn-primary mt-6">
        Back home
      </Link>
    </div>
  );
}
