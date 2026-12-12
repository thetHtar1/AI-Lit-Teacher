import { RISK_LABELS, SEVERITY_LABELS, sortFlags } from "@/lib/risks";
import { cx } from "@/lib/cx";
import type { RiskCategory, RiskFlag } from "@/lib/types";

const TONE: Record<RiskCategory, string> = {
  bias: "border-clay/40",
  hallucination: "border-gold/50",
  pedagogical: "border-indigo/30",
  equity: "border-pine/40",
};

const PILL: Record<RiskCategory, string> = {
  bias: "bg-clay/10 text-clay",
  hallucination: "bg-gold/10 text-gold",
  pedagogical: "bg-indigo/10 text-indigo",
  equity: "bg-pine/10 text-pine",
};

export function RiskFlags({ flags }: { flags: RiskFlag[] }) {
  const ordered = sortFlags(flags);
  return (
    <ul className="space-y-3">
      {ordered.map((flag, index) => {
        const meta = RISK_LABELS[flag.category];
        return (
          <li key={`${flag.category}-${index}`} className={cx("rounded-2xl border-l-4 bg-white px-4 py-4", TONE[flag.category])}>
            <div className="flex flex-wrap items-center gap-2">
              <span className={cx("rounded-full px-2.5 py-1 text-xs font-semibold", PILL[flag.category])}>
                {meta.title}
              </span>
              <span className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
                {SEVERITY_LABELS[flag.severity]}
              </span>
            </div>
            {flag.excerpt ? (
              <blockquote className="mt-3 border-l-2 border-line pl-3 text-sm italic text-ink">
                {flag.excerpt}
              </blockquote>
            ) : null}
            <p className="mt-3 text-sm leading-6 text-ink">{flag.explanation}</p>
            <p className="mt-2 text-sm leading-6 text-ink">
              <span className="font-semibold">Instead: </span>
              {flag.fix}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
