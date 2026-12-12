"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { Bar, padPanel, primary, secondary } from "@/components/hub-ui";
import type { CourseModule } from "@/lib/course";
import { initialQuizState, quizButtonLabel, quizChoiceIsCorrect, quizOptions, submitQuizStep } from "@/lib/quiz";

export function QuizPanel({
  module,
  onResult,
  onNext,
  hasNext,
}: {
  module: CourseModule;
  onResult: (score: number) => void;
  onNext: () => void;
  hasNext: boolean;
}) {
  const [state, setState] = useState(initialQuizState);
  const question = module.quiz[state.questionIndex];
  const options = quizOptions(question, state.questionIndex);
  const correct = quizChoiceIsCorrect(options, state.selected, question.correct);

  if (state.score !== null) {
    return (
      <section className={`${padPanel} max-w-2xl text-center`}>
        <div className="mx-auto mb-4 grid size-16 place-items-center rounded-2xl bg-emerald-100 text-success">
          <Icon name="award" size={31} />
        </div>
        <h2 className="font-display text-3xl font-bold">Quiz complete</h2>
        <p className="my-3 text-5xl font-bold text-brand">{state.score}%</p>
        <p className="mb-5 text-muted">
          You answered {state.points} of {module.quiz.length} correctly on the first try.{" "}
          {hasNext ? "We recommend continuing to the next module when you’re ready." : "Review your course progress to see what’s left."}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <button className={secondary} onClick={() => setState(initialQuizState())}>Try again</button>
          <button className={primary} onClick={onNext}>
            {hasNext ? "Next module" : "Course progress"} <Icon name="arrow" size={17} />
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className={`${padPanel} max-w-3xl`}>
      <p className="mb-2 text-sm font-semibold text-muted">Question {state.questionIndex + 1} of {module.quiz.length}</p>
      <Bar name="Quiz question progress" value={Math.round(((state.questionIndex + 1) / module.quiz.length) * 100)} />
      {question.scenario && (
        <p className="mt-5 rounded-xl bg-paper p-4 text-sm leading-relaxed text-ink">{question.scenario}</p>
      )}
      <h2 className="my-5 font-display text-2xl font-bold">{question.question}</h2>
      <div className={`grid gap-3 ${options.length === 3 && state.questionIndex === 1 ? "sm:grid-cols-3" : ""}`} role="group" aria-label="Answer choices">
        {options.map((option, index) => (
          <button
            key={option}
            aria-pressed={state.selected === index}
            disabled={state.checked}
            className={`flex min-h-14 items-center gap-3 rounded-xl border p-3 text-left text-sm font-semibold transition ${
              state.selected === index
                ? state.checked
                  ? correct
                    ? "border-emerald-700 bg-emerald-50"
                    : "border-rose-700 bg-rose-50"
                  : "border-brand bg-blue-50"
                : "border-line bg-white hover:bg-paper"
            }`}
            onClick={() => setState((current) => ({ ...current, selected: index }))}
          >
            <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg bg-paper">{"ABCDEFGHIJ"[index]}</span>
            {option}
          </button>
        ))}
      </div>
      {state.checked && (
        <p role="status" className={`mt-4 rounded-lg p-3 text-sm ${correct ? "bg-emerald-50 text-success" : "bg-rose-50 text-rose-900"}`}>
          <strong>{correct ? "Correct. " : "Not quite. "}</strong>
          {correct ? question.why : "Take another look and try a different answer."}
        </p>
      )}
      <button
        className={`${primary} mt-5`}
        disabled={state.selected === null}
        onClick={() => {
          const next = submitQuizStep(state, correct, module.quiz.length);
          if (next.score !== null && state.score === null) onResult(next.score);
          setState(next);
        }}
      >
        {quizButtonLabel(state, correct, module.quiz.length)}
        <Icon name="arrow" size={17} />
      </button>
    </section>
  );
}
