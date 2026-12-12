"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MediaImage } from "@/components/media-image";
import { ProseBlock } from "@/components/prose-block";
import { ScenarioPractice } from "@/components/scenario-practice";
import { stepKey } from "@/lib/catalog";
import { cx } from "@/lib/cx";
import { isStepComplete } from "@/lib/progress";
import type { CourseModule, ModuleStep, Scenario, StepType } from "@/lib/types";
import { useToolkit } from "@/lib/use-toolkit";

const STEP_LABEL: Record<StepType, string> = {
  content: "Read",
  scenario: "Practice",
  quiz: "Check",
  reflection: "Reflect",
};

export function ModulePlayer({
  module,
  scenarios,
  initialStepId,
}: {
  module: CourseModule;
  scenarios: Scenario[];
  initialStepId: string;
}) {
  const { state, ready, completeStep, saveQuiz, saveReflection } = useToolkit();
  const active = module.steps.find((step) => step.id === initialStepId) ?? module.steps[0];
  const index = module.steps.findIndex((step) => step.id === active.id);
  const previous = index > 0 ? module.steps[index - 1] : null;
  const next = index < module.steps.length - 1 ? module.steps[index + 1] : null;
  const doneCount = module.steps.filter((step) => ready && isStepComplete(state, module, step)).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="text-sm text-ink-soft">
        <Link href="/modules" className="font-semibold text-pine hover:text-pine-dark">
          Modules
        </Link>
        <span aria-hidden="true"> / </span>
        <span>{module.focus}</span>
      </p>
      <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-pine">
            {module.gradeBands.join(" · ")} · about {module.estimatedMinutes} min
          </p>
          <h1 className="mt-2 font-serif text-4xl leading-tight text-ink">{module.title}</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-ink-soft">{module.summary}</p>
        </div>
        <p className="text-sm font-semibold text-ink">
          {ready ? `${doneCount} of ${module.steps.length} steps done` : "Loading your place in this module"}
        </p>
      </div>

      <ul className="mt-6 flex flex-wrap gap-2">
        {module.objectives.map((objective) => (
          <li key={objective} className="rounded-full bg-white px-3 py-1 text-xs text-ink ring-1 ring-line">
            {objective}
          </li>
        ))}
      </ul>

      <div className="mt-8 grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <nav aria-label="Module steps" className="lg:sticky lg:top-24 lg:self-start">
          <ol className="flex gap-2 overflow-x-auto pb-1 lg:block lg:space-y-1 lg:overflow-visible">
            {module.steps.map((step, stepIndex) => {
              const done = ready && isStepComplete(state, module, step);
              const current = step.id === active.id;
              return (
                <li key={step.id} className="min-w-[12rem] lg:min-w-0">
                  <Link
                    href={`/modules/${module.id}?step=${step.id}`}
                    scroll={false}
                    aria-current={current ? "step" : undefined}
                    className={cx(
                      "flex h-full gap-3 rounded-2xl px-3 py-2",
                      current ? "bg-white shadow-card" : "hover:bg-white/80",
                    )}
                  >
                    <span
                      className={cx(
                        "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                        done ? "bg-pine text-paper" : "bg-paper-deep text-ink",
                      )}
                    >
                      {done ? (
                        <span aria-hidden="true">✓</span>
                      ) : (
                        stepIndex + 1
                      )}
                      {done ? <span className="sr-only">Completed step {stepIndex + 1}</span> : null}
                    </span>
                    <span>
                      <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-soft">
                        {STEP_LABEL[step.type]}
                      </span>
                      <span className="block text-sm font-semibold leading-5 text-ink">{step.title}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="min-w-0">
          <StepBody
            module={module}
            step={active}
            scenarios={scenarios}
            ready={ready}
            complete={ready && isStepComplete(state, module, active)}
            onCompleteStep={() => completeStep(module.id, active.id)}
            onQuiz={(optionId, correct) => saveQuiz(module.id, active.id, optionId, correct)}
            onReflection={(text) => saveReflection(module.id, active.id, text)}
            quizAnswer={state.quizzes[stepKey(module.id, active.id)]}
            reflection={state.reflections[stepKey(module.id, active.id)]?.text ?? ""}
          />
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            {previous ? (
              <Link href={`/modules/${module.id}?step=${previous.id}`} className="btn-secondary">
                Back
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link href={`/modules/${module.id}?step=${next.id}`} className="btn-primary">
                Next: {next.title}
              </Link>
            ) : (
              <Link href="/progress" className="btn-primary">
                See your progress
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StepBody({
  module,
  step,
  scenarios,
  ready,
  complete,
  onCompleteStep,
  onQuiz,
  onReflection,
  quizAnswer,
  reflection,
}: {
  module: CourseModule;
  step: ModuleStep;
  scenarios: Scenario[];
  ready: boolean;
  complete: boolean;
  onCompleteStep: () => void;
  onQuiz: (optionId: string, correct: boolean) => void;
  onReflection: (text: string) => void;
  quizAnswer?: { optionId: string; correct: boolean };
  reflection: string;
}) {
  if (step.type === "content") {
    return (
      <section className="card overflow-hidden">
        {step.imageKey ? (
          <div className="aspect-[16/7] bg-paper-deep">
            <MediaImage imageKey={step.imageKey} alt="" className="h-full w-full object-cover" />
          </div>
        ) : null}
        <div className="p-5 sm:p-7">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-pine">Read</p>
          <h2 className="mt-2 font-serif text-3xl text-ink">{step.title}</h2>
          <div className="mt-4 space-y-4 text-base leading-7">
            {step.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          {step.aside ? (
            <aside className="mt-6 rounded-2xl bg-paper-deep px-4 py-4">
              <p className="text-sm font-semibold text-ink">{step.aside.title}</p>
              <p className="mt-1 text-sm leading-6 text-ink-soft">{step.aside.text}</p>
            </aside>
          ) : null}
          <button type="button" className="btn-primary mt-6" onClick={onCompleteStep} disabled={!ready || complete}>
            {complete ? "Marked as read" : "Mark as read"}
          </button>
        </div>
      </section>
    );
  }

  if (step.type === "scenario") {
    const scenario = scenarios.find((item) => item.id === step.scenarioId);
    if (!scenario) {
      return <p className="text-sm text-clay">This step points at a scenario that is not in the file.</p>;
    }
    return (
      <div className="space-y-4">
        {step.intro ? <p className="text-base leading-7 text-ink-soft">{step.intro}</p> : null}
        <p className="text-sm text-ink-soft">
          You can move to the next step whenever you want. This practice counts toward the credential only after you
          mark it complete.
        </p>
        <ScenarioPractice key={scenario.id} scenario={scenario} />
      </div>
    );
  }

  if (step.type === "quiz") {
    return (
      <QuizPanel
        key={`${module.id}:${step.id}`}
        step={step}
        savedOptionId={quizAnswer?.optionId}
        onQuiz={onQuiz}
      />
    );
  }

  return (
    <ReflectionPanel
      key={`${module.id}:${step.id}`}
      prompt={step.prompt}
      title={step.title}
      guidance={step.guidance}
      initialText={reflection}
      alreadySaved={complete}
      onSave={onReflection}
    />
  );
}

function QuizPanel({
  step,
  savedOptionId,
  onQuiz,
}: {
  step: Extract<ModuleStep, { type: "quiz" }>;
  savedOptionId?: string;
  onQuiz: (optionId: string, correct: boolean) => void;
}) {
  const [selected, setSelected] = useState(savedOptionId ?? "");
  const [checked, setChecked] = useState(Boolean(savedOptionId));

  useEffect(() => {
    if (savedOptionId) {
      setSelected(savedOptionId);
      setChecked(true);
    }
  }, [savedOptionId]);

  const correct = selected === step.correctOptionId;

  return (
    <section className="card p-5 sm:p-7">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-pine">Check</p>
      <h2 className="mt-2 font-serif text-3xl text-ink">{step.title}</h2>
      <fieldset className="mt-5">
        <legend className="text-base leading-7 text-ink">{step.question}</legend>
        <div className="mt-4 space-y-2">
          {step.options.map((option) => (
            <label
              key={option.id}
              className={cx(
                "flex cursor-pointer gap-3 rounded-2xl border px-4 py-3 text-sm leading-6",
                selected === option.id ? "border-pine bg-pine/5" : "border-line bg-white",
              )}
            >
              <input
                type="radio"
                name={step.id}
                value={option.id}
                checked={selected === option.id}
                onChange={() => {
                  setSelected(option.id);
                  setChecked(false);
                }}
                className="mt-1"
              />
              <span>{option.text}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <button
        type="button"
        className="btn-primary mt-5"
        disabled={!selected}
        onClick={() => {
          setChecked(true);
          onQuiz(selected, selected === step.correctOptionId);
        }}
      >
        Check answer
      </button>
      {checked ? (
        <div className="mt-4 rounded-2xl bg-paper-deep px-4 py-4" aria-live="polite">
          <p className="text-sm font-semibold text-ink">{correct ? "That is the move." : "Not quite — here is the move."}</p>
          <p className="mt-2 text-sm leading-6 text-ink">{step.explanation}</p>
        </div>
      ) : null}
    </section>
  );
}

function ReflectionPanel({
  title,
  prompt,
  guidance,
  initialText,
  alreadySaved,
  onSave,
}: {
  title: string;
  prompt: string;
  guidance?: string;
  initialText: string;
  alreadySaved: boolean;
  onSave: (text: string) => void;
}) {
  const [text, setText] = useState(initialText);
  const [saved, setSaved] = useState(alreadySaved);

  useEffect(() => {
    setText(initialText);
    setSaved(alreadySaved);
  }, [initialText, alreadySaved]);

  return (
    <section className="card p-5 sm:p-7">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-pine">Reflect</p>
      <h2 className="mt-2 font-serif text-3xl text-ink">{title}</h2>
      <label htmlFor="reflection" className="mt-4 block text-base leading-7 text-ink">
        {prompt}
      </label>
      {guidance ? <p className="mt-2 text-sm text-ink-soft">{guidance}</p> : null}
      <textarea
        id="reflection"
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          setSaved(false);
        }}
        rows={6}
        className="field mt-4"
      />
      <button
        type="button"
        className="btn-primary mt-4"
        disabled={text.trim().length === 0}
        onClick={() => {
          onSave(text.trim());
          setSaved(true);
        }}
      >
        Save reflection
      </button>
      {saved ? <p className="mt-3 text-sm text-pine">Saved in this browser.</p> : null}
    </section>
  );
}
