"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ModuleCard } from "@/components/module-card";
import { NameBanner } from "@/components/name-banner";
import { SampleBanner } from "@/components/sample-banner";
import { recommendModules, type RecommendResult } from "@/lib/recommend";
import type { ModuleSummary, ScenarioHint } from "@/lib/types";

export function HomeScreen({
  sample,
  about,
  modules,
  hints,
}: {
  sample: boolean;
  about: string;
  modules: ModuleSummary[];
  hints: ScenarioHint[];
}) {
  const [problem, setProblem] = useState("");
  const [result, setResult] = useState<RecommendResult | null>(null);
  const [tooShort, setTooShort] = useState(false);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (problem.trim().length < 12) {
      setTooShort(true);
      setResult(null);
      return;
    }
    setTooShort(false);
    setResult(recommendModules(problem, modules, hints));
  }

  const recommended = result
    ? result.items
        .map((item) => ({
          item,
          module: modules.find((module) => module.id === item.moduleId),
        }))
        .filter((entry): entry is { item: RecommendResult["items"][number]; module: ModuleSummary } =>
          Boolean(entry.module),
        )
    : [];

  const heading =
    result?.mode === "match"
      ? "Practices that fit this note"
      : result?.mode === "general"
        ? "A place to start"
        : result?.mode === "grade"
          ? "Practices for that grade band"
          : result?.mode === "none"
            ? "No close match yet"
            : "";

  const explanation =
    result?.mode === "general"
      ? "Your note mentions AI without a specific classroom snag. Any of these practices will teach a move you can use this week."
      : result?.mode === "grade"
        ? "These cover the grade band in your note. Add what went wrong — a worksheet, a family email, a pasted essay — if you want a closer fit."
        : result?.mode === "none"
          ? "Nothing in the toolkit lined up with those words. Browse the modules, or name the task and what went wrong."
          : result?.mode === "match"
            ? "Best fit is first. The chips are the words that pointed here."
            : "";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-pine">
          AI as a Fellow Teacher&apos;s Toolkit
        </p>
        <h1 className="mt-3 font-serif text-4xl leading-tight text-ink sm:text-5xl">
          What do you want a second pair of eyes on?
        </h1>
        <p className="mt-4 text-lg leading-8 text-ink-soft">
          Describe a real classroom snag. The toolkit points you to a short practice: a flawed AI output,
          the risks in it, and a revised version you can compare. Your note stays in this browser.
        </p>
      </div>

      <div className="mt-8 max-w-3xl space-y-4">
        <NameBanner />
        <form onSubmit={onSubmit} className="card p-5 sm:p-6">
          <label htmlFor="problem" className="block font-serif text-2xl text-ink">
            Describe the problem
          </label>
          <p className="mt-1 text-sm text-ink-soft">
            A few sentences is enough. Mention the grade, the task, and what went wrong. Leave student names out.
          </p>
          <textarea
            id="problem"
            value={problem}
            onChange={(event) => setProblem(event.target.value)}
            rows={6}
            placeholder="Example: My 8th graders pasted a history reading from a chatbot. One of the quotes does not sound real, and I want a way to check it with them."
            className="field mt-4"
          />
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button type="submit" className="btn-primary">
              Find a practice
            </button>
            <Link href="/modules" className="text-sm font-semibold text-pine hover:text-pine-dark">
              Browse all modules
            </Link>
          </div>
        </form>
      </div>

      <div className="mt-8" aria-live="polite">
        {tooShort ? (
          <p className="text-sm text-clay">Add a little more detail so the match has something to go on.</p>
        ) : null}
        {result ? (
          <section>
            <h2 className="font-serif text-3xl text-ink">{heading}</h2>
            {explanation ? <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-soft">{explanation}</p> : null}
            {recommended.length > 0 ? (
              <ul className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {recommended.map(({ item, module }, index) => (
                  <li key={module.id}>
                    <ModuleCard
                      module={module}
                      matchedTerms={item.matchedTerms}
                      emphasis={result.mode === "match" && index === 0}
                    />
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        ) : null}
      </div>

      <section className="mt-14">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-serif text-3xl text-ink">The toolkit</h2>
          <Link href="/modules" className="text-sm font-semibold text-pine hover:text-pine-dark">
            See module details
          </Link>
        </div>
        <div className="mt-4">
          <SampleBanner show={sample} about={about} />
        </div>
        <ul className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {modules.map((module) => (
            <li key={module.id}>
              <ModuleCard module={module} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
