"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MediaImage } from "@/components/media-image";
import { ProseBlock } from "@/components/prose-block";
import { RiskFlags } from "@/components/risk-flags";
import { SideBySide } from "@/components/side-by-side";
import { RISK_CATEGORIES } from "@/lib/types";
import type { RiskCategory, Scenario } from "@/lib/types";
import { RISK_LABELS, compareFlags } from "@/lib/risks";
import { NOTE_MIN, formatWhen } from "@/lib/progress";
import { useToolkit } from "@/lib/use-toolkit";
import { cx } from "@/lib/cx";

export function ScenarioPractice({
  scenario,
  returnHref,
  returnLabel,
  titleAs = "h2",
}: {
  scenario: Scenario;
  returnHref?: string;
  returnLabel?: string;
  titleAs?: "h1" | "h2";
}) {
  const { state, ready, saveScenario } = useToolkit();
  const saved = state.scenarios[scenario.id];
  const [note, setNote] = useState("");
  const [flagged, setFlagged] = useState<RiskCategory[]>([]);
  const [draft, setDraft] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (!ready || hydrated) return;
    setNote(saved?.note ?? "");
    setFlagged(saved?.flagged ?? []);
    setDraft(saved?.improvedDraft ?? "");
    setRevealed(saved?.revealed ?? false);
    setHydrated(true);
  }, [ready, hydrated, saved]);

  function toggle(category: RiskCategory) {
    setFlagged((current) =>
      current.includes(category) ? current.filter((item) => item !== category) : [...current, category],
    );
  }

  function reveal() {
    setRevealed(true);
    saveScenario(scenario.id, { note, flagged, improvedDraft: draft, revealed: true });
  }

  function complete() {
    if (note.trim().length < NOTE_MIN) return;
    setRevealed(true);
    saveScenario(scenario.id, {
      note,
      flagged,
      improvedDraft: draft,
      revealed: true,
      complete: true,
    });
  }

  const comparison = compareFlags(flagged, scenario.riskFlags);
  const noteReady = note.trim().length >= NOTE_MIN;
  const completedAt = saved?.completedAt;

  return (
    <article className="space-y-6">
      <header className="space-y-4">
        <div className="overflow-hidden rounded-3xl bg-paper-deep">
          <div className="aspect-[16/7]">
            <MediaImage imageKey={scenario.imageKey} alt="" className="h-full w-full object-cover" />
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-pine">
            {scenario.subject} · Grades {scenario.gradeBand} · {scenario.estimatedMinutes} min
          </p>
          {titleAs === "h1" ? (
            <h1 className="mt-2 font-serif text-3xl text-ink">{scenario.title}</h1>
          ) : (
            <h2 className="mt-2 font-serif text-3xl text-ink">{scenario.title}</h2>
          )}
        </div>
      </header>

      <section className="card p-5 sm:p-6">
        <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-ink-soft">The situation</h3>
        <p className="mt-3 text-base leading-7 text-ink">{scenario.context}</p>
        <h3 className="mt-6 text-sm font-semibold uppercase tracking-[0.14em] text-ink-soft">What the teacher asked</h3>
        <p className="mt-3 whitespace-pre-wrap text-base leading-7 text-ink">{scenario.teacherPrompt}</p>
      </section>

      <section className="rounded-3xl border border-gold/40 bg-white p-5 sm:p-6">
        <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-gold">Unreviewed AI output</h3>
        <p className="mt-1 text-sm text-ink-soft">Read this the way you would read a handout the night before class.</p>
        <div className="mt-4">
          <ProseBlock text={scenario.rawOutput} />
        </div>
      </section>

      <section className="card p-5 sm:p-6">
        <h3 className="font-serif text-2xl text-ink">Your turn</h3>
        <p className="mt-2 text-sm leading-6 text-ink-soft">{scenario.practice.prompt}</p>
        <fieldset className="mt-4">
          <legend className="text-sm font-semibold text-ink">Which risks do you see?</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {RISK_CATEGORIES.map((category) => {
              const on = flagged.includes(category);
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(category)}
                  className={cx(
                    "rounded-full border px-3 py-1.5 text-left text-sm",
                    on ? "border-ink bg-ink text-paper" : "border-line bg-white text-ink hover:bg-paper",
                  )}
                >
                  <span className="font-semibold">{RISK_LABELS[category].title}</span>
                </button>
              );
            })}
          </div>
          <ul className="mt-3 space-y-1 text-xs leading-5 text-ink-soft">
            {RISK_CATEGORIES.map((category) => (
              <li key={category}>
                <span className="font-semibold text-ink">{RISK_LABELS[category].title}: </span>
                {RISK_LABELS[category].hint}
              </li>
            ))}
          </ul>
        </fieldset>
        <label htmlFor={`note-${scenario.id}`} className="mt-5 block text-sm font-semibold text-ink">
          What would you change?
        </label>
        <textarea
          id={`note-${scenario.id}`}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          rows={5}
          placeholder={scenario.practice.placeholder}
          className="field mt-2"
        />
        <p className="mt-2 text-xs text-ink-soft">
          {note.trim().length < NOTE_MIN
            ? `Write at least a sentence to finish (${note.trim().length}/${NOTE_MIN} characters).`
            : "That is enough to mark the scenario complete after you compare versions."}
        </p>
        {!revealed ? (
          <button type="button" className="btn-primary mt-4" onClick={reveal}>
            Show the revised version
          </button>
        ) : null}
      </section>

      {revealed ? (
        <section className="space-y-5" aria-live="polite">
          <div className="card p-5 sm:p-6">
            <h3 className="font-serif text-2xl text-ink">How your read compares</h3>
            {flagged.length === 0 ? (
              <p className="mt-3 text-sm leading-6 text-ink-soft">
                You have not marked a risk yet. You can still add one above, then look at the notes below.
              </p>
            ) : (
              <div className="mt-3 space-y-2 text-sm leading-6 text-ink">
                {comparison.caught.length > 0 ? (
                  <p>
                    You caught{" "}
                    {comparison.caught.map((category) => RISK_LABELS[category].title).join(", ")}.
                  </p>
                ) : (
                  <p>None of the risks you marked are the ones this sample highlights.</p>
                )}
                {comparison.missed.length > 0 ? (
                  <p>
                    Also in this sample:{" "}
                    {comparison.missed.map((category) => RISK_LABELS[category].title).join(", ")}.
                  </p>
                ) : null}
                {comparison.extra.length > 0 ? (
                  <p>
                    You also flagged {comparison.extra.map((category) => RISK_LABELS[category].title).join(", ")}.
                    This sample does not mark {comparison.extra.length === 1 ? "it" : "those"}. That caution can
                    still be right in your own classroom.
                  </p>
                ) : null}
              </div>
            )}
          </div>

          <div>
            <h3 className="font-serif text-2xl text-ink">Risk notes</h3>
            <div className="mt-3">
              <RiskFlags flags={scenario.riskFlags} />
            </div>
          </div>

          <div>
            <h3 className="font-serif text-2xl text-ink">Side by side</h3>
            <div className="mt-3">
              <SideBySide copy={scenario.sideBySide} raw={scenario.rawOutput} improved={scenario.improvedOutput} />
            </div>
          </div>

          <div className="card p-5 sm:p-6">
            <label htmlFor={`draft-${scenario.id}`} className="text-sm font-semibold text-ink">
              Optional: paste a revision you would actually use
            </label>
            <textarea
              id={`draft-${scenario.id}`}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              rows={5}
              placeholder="Your revision stays in this browser with the scenario."
              className="field mt-2"
            />
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button type="button" className="btn-primary" onClick={complete} disabled={!noteReady}>
                {completedAt ? "Scenario complete" : "Mark scenario complete"}
              </button>
              {completedAt ? (
                <p className="text-sm text-pine">Completed {formatWhen(completedAt)}.</p>
              ) : (
                <p className="text-sm text-ink-soft">Counts toward the micro-credential.</p>
              )}
            </div>
            {returnHref ? (
              <p className="mt-4">
                <Link href={returnHref} className="text-sm font-semibold text-pine hover:text-pine-dark">
                  {returnLabel ?? "Back"}
                </Link>
              </p>
            ) : null}
          </div>
        </section>
      ) : null}
    </article>
  );
}
