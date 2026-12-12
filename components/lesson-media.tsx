"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/icon";
import { iconButton, padPanel, eyebrow, secondary, Toggle } from "@/components/hub-ui";
import type { CourseModule } from "@/lib/course";

export function ModuleVideo({ src, title }: { src: string; title: string }) {
  return (
    <figure className="mb-5 overflow-hidden rounded-2xl bg-[#162763] text-white">
      <video
        className="aspect-video w-full bg-black"
        controls
        playsInline
        preload="metadata"
        src={src}
        aria-label={title}
      />
      <figcaption className="px-4 py-3 text-sm font-semibold">{title}</figcaption>
    </figure>
  );
}

export function Video({
  title,
  tips,
  steps,
  renderFrame,
}: {
  title: string;
  tips: string[];
  steps?: string[];
  renderFrame?: (frame: number) => ReactNode;
}) {
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [volume, setVolume] = useState(0.65);
  const [cc, setCC] = useState(true);
  const frame = Math.min(2, Math.floor(time / 8));

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setTime((value) => Math.min(24, value + 0.25)), 250);
    return () => window.clearInterval(timer);
  }, [playing]);

  useEffect(() => {
    if (time === 24) setPlaying(false);
  }, [time]);

  useEffect(() => {
    if (!playing || !volume || !("speechSynthesis" in window)) return;
    const utterance = new SpeechSynthesisUtterance(tips[frame]);
    utterance.volume = volume;
    window.speechSynthesis.speak(utterance);
    return () => window.speechSynthesis.cancel();
  }, [playing, frame, volume, tips]);

  const toggle = () => {
    if (time === 24) setTime(0);
    setPlaying(!playing);
  };

  return (
    <div className="overflow-hidden rounded-2xl bg-[#162763] text-white">
      <div className="relative grid min-h-60 place-items-center overflow-hidden bg-[radial-gradient(ellipse_at_top_right,#5676e0,transparent_68%)] px-5 py-10 text-center sm:min-h-72">
        <div className="pointer-events-none absolute -right-12 -top-20 size-72 rounded-full border border-white/25" />
        <div className="pointer-events-none absolute -right-6 -top-14 size-72 rounded-full border border-white/20" />
        <div className="relative grid justify-items-center gap-3">
          <p className={eyebrow}>Walkthrough preview</p>
          <h2 className="font-display text-2xl font-bold">
            {time === 0 ? title : (steps ?? ["Start with the goal", "Review the draft", "Make it classroom-ready"])[frame]}
          </h2>
          {renderFrame?.(frame)}
          {!playing && (
            <button className="grid size-14 place-items-center rounded-full bg-white text-brand hover:bg-blue-100" onClick={toggle} aria-label="Play walkthrough">
              <Icon name="play" size={25} />
            </button>
          )}
          {cc && time > 0 && <p className="rounded bg-[#111d43] px-3 py-2 text-sm">{tips[frame]}</p>}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 px-2 py-1 sm:px-4">
        <button className="grid size-11 place-items-center rounded hover:bg-white/20" onClick={toggle} aria-label={playing ? "Pause" : "Play"}>
          <Icon name={playing ? "pause" : "play"} />
        </button>
        <input className="h-11 min-w-20 flex-1 accent-[#a9bcff]" aria-label="Playback position" type="range" min="0" max="24" step=".25" value={time} onChange={(event) => setTime(Number(event.target.value))} />
        <span className="text-sm tabular-nums">0:{String(Math.floor(time)).padStart(2, "0")} / 0:24</span>
        <label className="flex min-h-11 items-center gap-1">
          <Icon name="volume" size={16} />
          <input className="h-11 w-14 accent-[#a9bcff]" aria-label="Narration volume" type="range" min="0" max="1" step=".05" value={volume} onChange={(event) => setVolume(Number(event.target.value))} />
        </label>
        <button aria-label="Captions" aria-pressed={cc} onClick={() => setCC(!cc)} className={`size-11 rounded text-sm font-bold ${cc ? "bg-white text-brand" : "hover:bg-white/20"}`}>
          CC
        </button>
      </div>
    </div>
  );
}

function Screenshot({ text, improved }: { text: string; improved: boolean }) {
  return (
    <div className="flex min-h-60 w-full flex-col rounded-xl border border-line bg-[#f5f8ff] text-left">
      <div className="flex items-center gap-1.5 border-b border-line p-3">
        <i className="size-2 rounded-full bg-[#8b9ac1]" />
        <i className="size-2 rounded-full bg-[#8b9ac1]" />
        <i className="size-2 rounded-full bg-[#8b9ac1]" />
        <span className="ml-2 text-sm font-semibold text-muted">AI workspace · example</span>
      </div>
      <div className="grid flex-1 content-center gap-3 p-4 sm:p-6">
          <span className={`w-fit rounded-full px-2.5 py-1 text-sm font-semibold ${improved ? "bg-emerald-100 text-success" : "bg-amber-100 text-amber-900"}`}>
          {improved ? "After" : "Before"}
        </span>
        <div className="rounded-lg border border-line bg-white p-3 text-sm leading-relaxed">{text}</div>
        <div aria-hidden="true" className="h-2 w-2/5 rounded bg-blue-200" />
      </div>
    </div>
  );
}

export function Examples({ module }: { module: CourseModule }) {
  const [after, setAfter] = useState(false);
  const [compare, setCompare] = useState(50);
  const [slide, setSlide] = useState(0);
  const [pin, setPin] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const zoomTrigger = useRef<HTMLButtonElement>(null);
  const slides: [string, string][] = [
    [module.before, module.after],
    [module.painPoint, module.support],
  ];
  const [old, improved] = slides[slide];

  return (
    <section className={padPanel}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3">
        <h2 className="font-display text-xl font-bold">Explore a worked example</h2>
        <Toggle value={after} onChange={() => { setAfter(!after); setCompare(after ? 0 : 100); }}>
          Show after example
        </Toggle>
      </div>
      <div className="relative isolate">
        <div aria-hidden={compare === 100}>
          <Screenshot text={old} improved={false} />
        </div>
        <div aria-hidden={compare !== 100} className="pointer-events-none absolute inset-0" style={{ clipPath: `inset(0 ${100 - compare}% 0 0)` }}>
          <Screenshot text={improved} improved />
        </div>
        {compare > 0 && compare < 100 && <span className="pointer-events-none absolute inset-y-0 w-0.5 bg-brand" style={{ left: `${compare}%` }} />}
        {[0, 1].map((index) => (
          <button
            key={index}
            aria-expanded={pin === index}
            aria-label={`Annotation ${index + 1}`}
            onClick={() => setPin(pin === index ? null : index)}
            className={`absolute grid size-11 place-items-center rounded-full border-2 border-white bg-brand text-sm font-bold text-white shadow-md hover:bg-[#173894] ${index === 0 ? "right-3 top-2" : "bottom-3 right-3"}`}
          >
            {index + 1}
          </button>
        ))}
      </div>
      {pin !== null && (
        <p role="status" className="mt-3 rounded-lg bg-blue-50 p-3 text-sm text-ink">
          {pin === 0 ? "The workspace is illustrative. Use a tool approved by your school." : module.tip}
        </p>
      )}
      <label className="mt-4 block text-sm font-semibold">
        Compare before and after
        <input
          type="range"
          min="0"
          max="100"
          value={compare}
          onChange={(event) => {
            setCompare(Number(event.target.value));
            setAfter(Number(event.target.value) === 100);
          }}
          className="block h-11 w-full accent-brand"
        />
      </label>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button aria-label="Previous example" className={iconButton} onClick={() => { setSlide((slide + 1) % 2); setPin(null); }}>
            <Icon name="back" />
          </button>
          <span className="text-sm text-muted" aria-live="polite">Example {slide + 1} of 2</span>
          <button aria-label="Next example" className={iconButton} onClick={() => { setSlide((slide + 1) % 2); setPin(null); }}>
            <Icon name="arrow" />
          </button>
        </div>
        <button ref={zoomTrigger} className={secondary} onClick={() => dialog.current?.showModal()}>
          <Icon name="zoom" size={18} /> Zoom example
        </button>
      </div>
      <dialog ref={dialog} onClose={() => zoomTrigger.current?.focus()} aria-labelledby="zoom-title" className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-3xl rounded-2xl border border-line p-5 text-ink backdrop:bg-[#111a36]/75">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="zoom-title" className="font-display text-xl font-bold">Example {slide + 1} · enlarged</h2>
          <button autoFocus className={iconButton} aria-label="Close zoom" onClick={() => dialog.current?.close()}>
            <Icon name="close" />
          </button>
        </div>
        <Screenshot text={compare >= 50 ? improved : old} improved={compare >= 50} />
      </dialog>
    </section>
  );
}
