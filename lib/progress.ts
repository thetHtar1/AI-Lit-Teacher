import type { CourseModule, ModuleStep, RiskCategory, ToolkitState } from "@/lib/types";
import { RISK_CATEGORIES } from "@/lib/types";
import { stepKey } from "@/lib/catalog";

export const STORAGE_KEY = "fellow-teacher-toolkit:v1";
export const NOTE_MIN = 20;

export const emptyState: ToolkitState = {
  version: 1,
  profile: null,
  completedSteps: {},
  scenarios: {},
  quizzes: {},
  reflections: {},
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isRisk(value: unknown): value is RiskCategory {
  return typeof value === "string" && (RISK_CATEGORIES as readonly string[]).includes(value);
}

export function sanitizeState(value: unknown): ToolkitState {
  if (!isRecord(value) || value.version !== 1) return emptyState;

  const profile = isRecord(value.profile) && typeof value.profile.displayName === "string"
    ? { displayName: value.profile.displayName.slice(0, 40) }
    : null;

  const completedSteps: ToolkitState["completedSteps"] = {};
  if (isRecord(value.completedSteps)) {
    for (const [key, stamp] of Object.entries(value.completedSteps)) {
      if (typeof stamp === "string") completedSteps[key] = stamp;
    }
  }

  const scenarios: ToolkitState["scenarios"] = {};
  if (isRecord(value.scenarios)) {
    for (const [id, attempt] of Object.entries(value.scenarios)) {
      if (!isRecord(attempt)) continue;
      const flagged = Array.isArray(attempt.flagged) ? attempt.flagged.filter(isRisk) : [];
      scenarios[id] = {
        note: typeof attempt.note === "string" ? attempt.note : "",
        flagged,
        improvedDraft: typeof attempt.improvedDraft === "string" ? attempt.improvedDraft : "",
        revealed: attempt.revealed === true,
        completedAt: typeof attempt.completedAt === "string" ? attempt.completedAt : null,
      };
    }
  }

  const quizzes: ToolkitState["quizzes"] = {};
  if (isRecord(value.quizzes)) {
    for (const [key, answer] of Object.entries(value.quizzes)) {
      if (!isRecord(answer) || typeof answer.optionId !== "string") continue;
      quizzes[key] = {
        optionId: answer.optionId,
        correct: answer.correct === true,
        answeredAt: typeof answer.answeredAt === "string" ? answer.answeredAt : new Date(0).toISOString(),
      };
    }
  }

  const reflections: ToolkitState["reflections"] = {};
  if (isRecord(value.reflections)) {
    for (const [key, entry] of Object.entries(value.reflections)) {
      if (!isRecord(entry) || typeof entry.text !== "string") continue;
      reflections[key] = {
        text: entry.text,
        savedAt: typeof entry.savedAt === "string" ? entry.savedAt : new Date(0).toISOString(),
      };
    }
  }

  return { version: 1, profile, completedSteps, scenarios, quizzes, reflections };
}

export function cleanDisplayName(value: string): string | null {
  const name = value.replace(/\s+/g, " ").trim();
  if (!name) return null;
  return name.slice(0, 40);
}

export function isStepComplete(state: ToolkitState, module: CourseModule, step: ModuleStep): boolean {
  if (step.type === "scenario") {
    return Boolean(state.scenarios[step.scenarioId]?.completedAt);
  }
  return Boolean(state.completedSteps[stepKey(module.id, step.id)]);
}

export function completedScenarioIds(state: ToolkitState): string[] {
  return Object.entries(state.scenarios)
    .filter((entry): entry is [string, (typeof entry)[1] & { completedAt: string }] => {
      return typeof entry[1].completedAt === "string";
    })
    .sort((a, b) => a[1].completedAt.localeCompare(b[1].completedAt))
    .map(([id]) => id);
}

export function credentialAwardedAt(state: ToolkitState, required: number): string | null {
  const done = completedScenarioIds(state);
  if (done.length < required) return null;
  return state.scenarios[done[required - 1]]?.completedAt ?? null;
}

export function formatWhen(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}
