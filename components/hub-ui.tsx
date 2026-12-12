import type { ReactNode } from "react";
import { Icon } from "@/components/icon";

export const primary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#193ca9] active:scale-[.98] disabled:cursor-not-allowed disabled:bg-slate-500";
export const secondary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-brand/40 hover:bg-blue-50 active:scale-[.98]";
export const panel = "rounded-2xl border border-line bg-white shadow-[0_2px_5px_#20396605]";
export const padPanel = `${panel} p-5 sm:p-6`;
export const eyebrow = "text-sm font-bold tracking-[.10em] uppercase";
export const iconButton = "inline-flex size-11 shrink-0 items-center justify-center rounded-lg transition hover:bg-blue-100 active:scale-95";

export function num(index: number): string {
  return String(index + 1).padStart(2, "0");
}

export function HeroArt() {
  return (
    <svg aria-hidden="true" viewBox="0 0 440 280" className="h-full w-full" fill="none">
      <defs>
        <pattern id="dots" width="17" height="17" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.2" fill="#b4c7ff" opacity=".37" />
        </pattern>
        <linearGradient id="halo" x2="1" y2="1">
          <stop stopColor="#7c9cff" stopOpacity=".25" />
          <stop offset="1" stopColor="#9d9cff" stopOpacity=".05" />
        </linearGradient>
      </defs>
      <circle cx="247" cy="144" r="122" fill="url(#halo)" stroke="#9ab4ff" strokeOpacity=".32" />
      <circle cx="247" cy="144" r="103" stroke="#afc3ff" strokeOpacity=".3" strokeDasharray="3 6" />
      <path d="M19 65h148v153H19zm302-29h100v116H321z" fill="url(#dots)" />
      <path d="M20 196c29 41 119 39 221 12 102-27 177-80 166-111-9-24-58-26-99-20" stroke="#94b4ff" strokeOpacity=".56" strokeDasharray="4 6" />
      <g transform="rotate(-9 231 140)">
        <rect x="105" y="65" width="234" height="152" rx="15" fill="#162e9d" opacity=".38" transform="translate(5 9)" />
        <rect x="105" y="65" width="234" height="152" rx="15" fill="#f1f5ff" stroke="#a6bcff" strokeWidth="2" />
        <path d="M106 80a14 14 0 0 1 14-14h204a14 14 0 0 1 14 14v14H106z" fill="#cfddff" />
        <circle cx="122" cy="80" r="3" fill="#5275df" />
        <circle cx="133" cy="80" r="3" fill="#7793ed" />
        <circle cx="144" cy="80" r="3" fill="#91a9f5" />
        <rect x="121" y="108" width="39" height="92" rx="7" fill="#dce7ff" />
        <path d="M132 123h17m-17 12h17m-17 12h12" stroke="#6d89dd" strokeWidth="3" strokeLinecap="round" />
        <rect x="174" y="109" width="148" height="41" rx="8" fill="#dce7ff" />
        <path d="M188 124h91m-91 12h61" stroke="#6d89dd" strokeWidth="4" strokeLinecap="round" />
        <rect x="190" y="160" width="132" height="39" rx="8" fill="#355de1" />
        <path d="M205 174h90m-90 11h62" stroke="#c5d4ff" strokeWidth="4" strokeLinecap="round" />
      </g>
      <g transform="rotate(10 346 195)">
        <rect x="293" y="169" width="104" height="55" rx="12" fill="#172c91" opacity=".35" transform="translate(3 6)" />
        <rect x="293" y="169" width="104" height="55" rx="12" fill="#dcfaed" />
        <circle cx="318" cy="196" r="13" fill="#a5e7c9" />
        <path d="m312 196 4 4 7-8" stroke="#14654c" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M339 191h41m-41 11h29" stroke="#429a7b" strokeWidth="3.5" strokeLinecap="round" />
      </g>
      <path d="M347 42c0 16-8 24-24 24 16 0 24 8 24 24 0-16 8-24 24-24-16 0-24-8-24-24Z" fill="#d9e5ff" />
      <path d="M72 93c0 9-5 14-14 14 9 0 14 5 14 14 0-9 5-14 14-14-9 0-14-5-14-14Zm314 34c0 7-4 11-11 11 7 0 11 4 11 11 0-7 4-11 11-11-7 0-11-4-11-11Z" fill="#a8c0ff" />
      <circle cx="98" cy="232" r="4" fill="#a8c0ff" />
      <circle cx="281" cy="36" r="3" fill="#b3caff" />
      <circle cx="397" cy="93" r="3" fill="#b3caff" />
    </svg>
  );
}

export function Tile({ icon, className = "" }: { icon: string; className?: string }) {
  return (
    <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${className}`}>
      <Icon name={icon} />
    </span>
  );
}

export function Bar({ value, name }: { value: number; name: string }) {
  return (
    <div role="progressbar" aria-label={name} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} className="h-2 overflow-hidden rounded-full bg-[#e7edf5]">
      <div className="h-full rounded-full bg-[#2c9872] transition-[width] duration-500" style={{ width: `${value}%` }} />
    </div>
  );
}

export function Toggle({ value, onChange, children }: { value: boolean; onChange: () => void; children: ReactNode }) {
  return (
    <button type="button" role="switch" aria-checked={value} onClick={onChange} className="inline-flex min-h-11 items-center gap-2 rounded-lg text-left text-sm font-semibold">
      <span className={`flex h-6 w-11 shrink-0 items-center rounded-full p-1 transition ${value ? "bg-brand" : "bg-slate-500"}`}>
        <span className={`size-4 rounded-full bg-white transition-transform ${value ? "translate-x-5" : ""}`} />
      </span>
      {children}
    </button>
  );
}

export function Heading({ eyebrow: kicker, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="mb-6">
      <p className={`${eyebrow} mb-2 text-brand`}>{kicker}</p>
      <h1 className="font-display text-3xl font-bold tracking-tight sm:text-[42px] sm:leading-tight">{title}</h1>
      <p className="mt-2 max-w-2xl text-muted">{description}</p>
    </div>
  );
}

export function Badge({ name, earned }: { name: string; earned: boolean }) {
  return (
    <span className={`inline-flex min-h-8 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${earned ? "bg-emerald-100 text-success" : "bg-[#edf1f8] text-muted"}`}>
      <Icon name={earned ? "check" : "award"} size={14} />
      {name}
      <span className="sr-only">{earned ? " badge earned" : " badge not yet earned"}</span>
    </span>
  );
}

export function Pin({ number, name, selected, seen, onClick }: { number: number; name: string; selected: boolean; seen?: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-label={`Hotspot ${number}: ${name}`} aria-expanded={selected} onClick={onClick} className="grid size-11 shrink-0 place-items-center rounded-full outline-offset-0 transition active:scale-95">
      <span className={`grid size-7 place-items-center rounded-full border-2 text-sm font-bold shadow-sm transition ${selected ? "border-[#183da7] bg-[#183da7] text-white" : seen ? "border-emerald-200 bg-emerald-50 text-success" : "border-blue-100 bg-white text-brand hover:bg-blue-100"}`}>
        {number}
      </span>
    </button>
  );
}
