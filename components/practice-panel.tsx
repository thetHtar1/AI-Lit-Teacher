"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { padPanel, primary, secondary, Toggle } from "@/components/hub-ui";
import type { CourseModule } from "@/lib/course";
import { buildPrompt, matchFeedback, placeSolution } from "@/lib/prompts";

export function PracticePanel({
  module,
  matches,
  onQuiz,
}: {
  module: CourseModule;
  matches: { problem: string; solution: string }[];
  onQuiz: () => void;
}) {
  const [mode, setMode] = useState(0);
  const [fields, setFields] = useState(["", "", ""]);
  const [tips, setTips] = useState(true);
  const [picked, setPicked] = useState<number | null>(null);
  const [placements, setPlacements] = useState<Record<number, number>>({});
  const [feedback, setFeedback] = useState("");
  const [copy, setCopy] = useState("");
  const prompt = buildPrompt(fields, module.after);
  const order = [2, 0, 1];

  function place(slot: number, value: number) {
    const next = placeSolution(placements, slot, value, matches.length);
    if (!next) return;
    setPlacements(next);
    setPicked(null);
    setFeedback("");
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2" aria-label="Choose activity">
        {["Prompt builder", "Match problem to solution"].map((text, index) => (
          <button aria-pressed={mode === index} key={text} className={mode === index ? primary : secondary} onClick={() => setMode(index)}>
            {text}
          </button>
        ))}
      </div>
      {mode === 0 ? (
        <div className={`${padPanel} grid gap-6 lg:grid-cols-2`}>
          <section>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3">
              <h2 className="font-display text-xl font-bold">Build your prompt</h2>
              <Toggle value={tips} onChange={() => setTips(!tips)}>Show tips</Toggle>
            </div>
            {tips && <p className="mb-4 rounded-lg bg-blue-50 p-3 text-sm text-ink">{module.tip}</p>}
            {["Grade level or subject", "What should AI create?", "Preferred format"].map((text, index) => (
              <label key={text} className="mb-3 block text-sm font-semibold">
                {text}
                <input
                  className="mt-1 block min-h-11 w-full rounded-lg border border-line bg-paper px-3 text-sm font-normal"
                  value={fields[index]}
                  placeholder={["e.g. Grade 5 science", "e.g. three questions about the Moon", "e.g. a numbered list with an answer key"][index]}
                  onChange={(event) => {
                    setFields(fields.map((value, field) => (index === field ? event.target.value : value)));
                    setCopy("");
                  }}
                />
              </label>
            ))}
          </section>
          <section className="rounded-xl bg-[#edf2ff] p-5">
            <p className="text-sm font-bold tracking-[.10em] text-brand uppercase">Live preview</p>
            <p className="my-4 break-words leading-relaxed">{prompt}</p>
            <button
              className={secondary}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(prompt);
                  setCopy("Prompt copied.");
                } catch {
                  setCopy("Copy is unavailable. Select the prompt text to copy it.");
                }
              }}
            >
              Copy prompt
            </button>
            <p className="mt-2 text-sm text-muted" role="status">{copy}</p>
          </section>
        </div>
      ) : (
        <section className={padPanel}>
          <h2 className="font-display text-xl font-bold">Match the problem to the solution</h2>
          <p className="mt-1 text-sm text-muted">Drag a solution to a problem, or select a solution and then select a problem.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {order.map((index) => (
              <button
                key={matches[index].solution}
                draggable
                onDragStart={(event) => event.dataTransfer.setData("text/plain", String(index))}
                aria-pressed={picked === index}
                onClick={() => setPicked(picked === index ? null : index)}
                className={picked === index ? primary : secondary}
              >
                {matches[index].solution}
                {Object.values(placements).includes(index) && <Icon name="check" size={15} />}
              </button>
            ))}
          </div>
          <div className="my-4 grid gap-3 xl:grid-cols-3">
            {matches.map((match, index) => (
              <button
                key={match.problem}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  const data = event.dataTransfer.getData("text/plain");
                  if (data.trim()) place(index, Number(data));
                }}
                onClick={() => {
                  if (picked !== null) place(index, picked);
                }}
                className="min-h-24 rounded-xl border border-dashed border-[#8296bc] bg-paper p-3 text-left text-sm hover:border-brand hover:bg-blue-50"
              >
                <strong className="block">{match.problem}</strong>
                <span className="mt-2 block text-muted">
                  {placements[index] === undefined ? "Drop or select a solution" : matches[placements[index]].solution}
                </span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button className={primary} onClick={() => setFeedback(matchFeedback(placements, matches.length))}>Check matches</button>
            <button className={secondary} onClick={() => { setPlacements({}); setPicked(null); setFeedback(""); }}>Reset</button>
          </div>
          <p className="mt-3 text-sm font-semibold" role="status">{feedback}</p>
        </section>
      )}
      <button className={primary} onClick={onQuiz}>
        Try the module quiz <Icon name="arrow" size={17} />
      </button>
    </div>
  );
}
