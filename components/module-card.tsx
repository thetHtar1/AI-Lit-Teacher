import Link from "next/link";
import { MediaImage } from "@/components/media-image";
import { cx } from "@/lib/cx";
import type { ModuleSummary } from "@/lib/types";

export function ModuleCard({
  module,
  matchedTerms,
  emphasis,
}: {
  module: ModuleSummary;
  matchedTerms?: string[];
  emphasis?: boolean;
}) {
  return (
    <Link
      href={`/modules/${module.id}`}
      className={cx(
        "card group flex h-full flex-col overflow-hidden transition hover:-translate-y-0.5",
        emphasis && "ring-2 ring-pine",
      )}
    >
      <div className="aspect-[16/9] bg-paper-deep">
        <MediaImage imageKey={module.imageKey} alt="" className="h-full w-full object-cover" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        {emphasis ? (
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold">Best fit</p>
        ) : null}
        <p className={cx("text-xs font-semibold uppercase tracking-[0.14em] text-pine", emphasis && "mt-2")}>
          {module.focus}
        </p>
        <h3 className="mt-2 font-serif text-2xl leading-tight text-ink group-hover:text-pine-dark">{module.title}</h3>
        <p className="mt-2 flex-1 text-sm leading-6 text-ink-soft">{module.summary}</p>
        <p className="mt-4 text-xs text-ink-soft">
          {module.gradeBands.join(" · ")} · {module.estimatedMinutes} min · {module.scenarioCount}{" "}
          {module.scenarioCount === 1 ? "practice" : "practices"}
        </p>
        {matchedTerms && matchedTerms.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {matchedTerms.map((term) => (
              <li key={term} className="rounded-full bg-paper-deep px-2.5 py-1 text-xs text-ink">
                {term}
              </li>
            ))}
          </ul>
        ) : null}
        <span className="mt-4 text-sm font-semibold text-pine">Start this practice</span>
      </div>
    </Link>
  );
}
