import { ProseBlock } from "@/components/prose-block";
import type { SideBySide as SideBySideCopy } from "@/lib/types";

export function SideBySide({
  copy,
  raw,
  improved,
}: {
  copy: SideBySideCopy;
  raw: string;
  improved: string;
}) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-2xl border border-clay/30 bg-white p-4 sm:p-5">
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-clay">{copy.rawLabel}</h3>
          <div className="mt-3">
            <ProseBlock text={raw} />
          </div>
        </article>
        <article className="rounded-2xl border border-pine/30 bg-white p-4 sm:p-5">
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-pine">{copy.improvedLabel}</h3>
          <div className="mt-3">
            <ProseBlock text={improved} />
          </div>
        </article>
      </div>
      <div className="rounded-2xl bg-paper-deep px-4 py-4 sm:px-5">
        <h3 className="text-sm font-semibold text-ink">What changed</h3>
        <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-6 text-ink">
          {copy.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
