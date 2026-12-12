import type { RiskCategory, RiskFlag, Severity } from "@/lib/types";

export const RISK_LABELS: Record<RiskCategory, { title: string; hint: string }> = {
  bias: {
    title: "Bias",
    hint: "Stereotypes, single stories, or unfair assumptions about a group.",
  },
  hallucination: {
    title: "Hallucination",
    hint: "Invented facts, fake citations, or numbers that do not hold.",
  },
  pedagogical: {
    title: "Pedagogical",
    hint: "The task skips the thinking you meant students to do.",
  },
  equity: {
    title: "Equity",
    hint: "Access, language, disability, or culture is handled unfairly.",
  },
};

export const SEVERITY_LABELS: Record<Severity, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

const SEVERITY_ORDER: Record<Severity, number> = { high: 0, medium: 1, low: 2 };

export function sortFlags(flags: RiskFlag[]): RiskFlag[] {
  return [...flags].sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);
}

export function compareFlags(selected: RiskCategory[], flags: RiskFlag[]) {
  const expert = Array.from(new Set(flags.map((flag) => flag.category)));
  const caught = expert.filter((category) => selected.includes(category));
  const missed = expert.filter((category) => !selected.includes(category));
  const extra = selected.filter((category) => !expert.includes(category));
  return { expert, caught, missed, extra };
}
