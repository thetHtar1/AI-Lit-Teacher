import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="no-print mt-16 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-ink-soft sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>Progress stays in this browser. Course text lives in the JSON files.</p>
        <p>
          <Link href="/modules" className="font-semibold text-pine hover:text-pine-dark">
            Browse modules
          </Link>
        </p>
      </div>
    </footer>
  );
}
