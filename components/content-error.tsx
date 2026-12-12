export function ContentErrorPanel({ details }: { details: string[] }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-clay">Course files need a fix</p>
      <h1 className="mt-2 font-serif text-4xl text-ink">The JSON did not load</h1>
      <p className="mt-3 max-w-2xl text-ink-soft">
        Edit the file named in each line, save, and refresh. The field list is in the README.
      </p>
      <ul className="mt-6 space-y-2">
        {details.map((detail, index) => (
          <li key={`${detail}-${index}`} className="rounded-2xl bg-white px-4 py-3 font-mono text-sm text-ink">
            {detail}
          </li>
        ))}
      </ul>
    </div>
  );
}
