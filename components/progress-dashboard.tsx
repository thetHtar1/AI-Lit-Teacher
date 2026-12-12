"use client";

import Link from "next/link";
import { useState } from "react";
import { cx } from "@/lib/cx";
import { credentialAwardedAt, completedScenarioIds, formatWhen, isStepComplete } from "@/lib/progress";
import { useToolkit } from "@/lib/use-toolkit";
import type { CourseModule, CredentialDefinition, ScenarioMeta } from "@/lib/types";

export function ProgressDashboard({
  modules,
  scenarios,
  credential,
  displayTitle,
}: {
  modules: CourseModule[];
  scenarios: ScenarioMeta[];
  credential: CredentialDefinition;
  displayTitle: string;
}) {
  const { state, ready, resetProgress } = useToolkit();
  const [confirming, setConfirming] = useState(false);

  if (!ready) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <p className="text-sm text-ink-soft">Loading the progress saved in this browser…</p>
      </div>
    );
  }

  const doneIds = completedScenarioIds(state);
  const awardedAt = credentialAwardedAt(state, credential.requiredScenarios);
  const name = state.profile?.displayName ?? "Teacher";
  const ratio = Math.min(doneIds.length, credential.requiredScenarios) / credential.requiredScenarios;
  const percent = Math.round(ratio * 100);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-pine">Progress</p>
      <h1 className="mt-2 font-serif text-4xl text-ink">
        {state.profile ? `${name}'s toolkit` : "Your toolkit"}
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-7 text-ink-soft">
        {doneIds.length} of {scenarios.length} scenarios in this toolkit are finished. Complete{" "}
        {credential.requiredScenarios} to earn the credential. {awardedAt ? "It is earned." : "It is not earned yet."}{" "}
        Nothing here leaves this browser.
      </p>
      {!state.profile ? (
        <p className="mt-3 text-sm">
          <Link href="/profile" className="font-semibold text-pine hover:text-pine-dark">
            Add your name
          </Link>{" "}
          <span className="text-ink-soft">if you want it on the credential.</span>
        </p>
      ) : null}

      <section
        id="credential"
        className="mt-8 rounded-3xl border-2 border-ink bg-white px-6 py-8 sm:px-10"
        aria-label="Micro-credential"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-pine">{displayTitle}</p>
        {awardedAt ? (
          <>
            <h2 className="mt-3 font-serif text-4xl text-ink">{credential.title}</h2>
            <p className="mt-4 text-lg text-ink">Awarded to {name}</p>
            <p className="mt-1 text-sm text-ink-soft">{formatWhen(awardedAt)}</p>
            <p className="mt-4 max-w-xl text-sm leading-6 text-ink">{credential.summary}</p>
            <button type="button" className="btn-secondary no-print mt-6" onClick={() => window.print()}>
              Print or save
            </button>
          </>
        ) : (
          <>
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">Not earned yet</p>
            <h2 className="mt-2 font-serif text-3xl text-ink">{credential.title}</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-ink-soft">{credential.summary}</p>
            <div className="mt-5" aria-hidden="true">
              <div className="h-2 overflow-hidden rounded-full bg-paper-deep">
                <div className="h-full rounded-full bg-pine" style={{ width: `${percent}%` }} />
              </div>
            </div>
            <p className="mt-2 text-sm font-semibold text-ink">
              {doneIds.length} of {credential.requiredScenarios} scenarios
            </p>
          </>
        )}
      </section>

      <section className="no-print mt-10">
        <h2 className="font-serif text-2xl text-ink">Scenarios</h2>
        <ul className="mt-4 divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white">
          {scenarios.map((scenario) => {
            const attempt = state.scenarios[scenario.id];
            const href = scenario.stepId
              ? `/modules/${scenario.moduleId}?step=${scenario.stepId}`
              : `/practice/${scenario.id}`;
            return (
              <li key={scenario.id} className="flex flex-col gap-2 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-soft">
                    {scenario.subject} · Grades {scenario.gradeBand}
                  </p>
                  <Link href={href} className="mt-1 block font-semibold text-ink hover:text-pine-dark">
                    {scenario.title}
                  </Link>
                  <p className="text-sm text-ink-soft">{scenario.moduleTitle}</p>
                </div>
                <p className={cx("text-sm font-semibold", attempt?.completedAt ? "text-pine" : "text-ink-soft")}>
                  {attempt?.completedAt ? `Done ${formatWhen(attempt.completedAt)}` : "Not yet"}
                </p>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="no-print mt-10">
        <h2 className="font-serif text-2xl text-ink">Modules</h2>
        <ul className="mt-4 grid gap-4 md:grid-cols-3">
          {modules.map((module) => {
            const done = module.steps.filter((step) => isStepComplete(state, module, step)).length;
            return (
              <li key={module.id} className="card p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-pine">{module.focus}</p>
                <h3 className="mt-2 font-serif text-xl text-ink">
                  <Link href={`/modules/${module.id}`} className="hover:text-pine-dark">
                    {module.title}
                  </Link>
                </h3>
                <p className="mt-3 text-sm text-ink-soft">
                  {done} of {module.steps.length} steps
                </p>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="no-print mt-10 rounded-3xl border border-line bg-white px-5 py-5">
        <h2 className="font-serif text-xl text-ink">Reset progress</h2>
        <p className="mt-2 text-sm text-ink-soft">Clears scenarios, quizzes, and reflections. Your name stays.</p>
        {confirming ? (
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                resetProgress();
                setConfirming(false);
              }}
            >
              Yes, clear it
            </button>
            <button type="button" className="btn-secondary" onClick={() => setConfirming(false)}>
              Keep my progress
            </button>
          </div>
        ) : (
          <button type="button" className="btn-secondary mt-4" onClick={() => setConfirming(true)}>
            Reset progress
          </button>
        )}
      </section>
    </div>
  );
}
