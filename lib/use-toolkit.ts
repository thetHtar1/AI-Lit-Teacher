"use client";

import { useCallback, useEffect, useState } from "react";
import type { RiskCategory, ToolkitState } from "@/lib/types";
import {
  STORAGE_KEY,
  cleanDisplayName,
  emptyState,
  sanitizeState,
} from "@/lib/progress";
import { stepKey } from "@/lib/catalog";

const CHANGE_EVENT = "fellow-teacher-progress";

function readStorage(): ToolkitState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState;
    return sanitizeState(JSON.parse(raw) as unknown);
  } catch {
    return emptyState;
  }
}

function writeStorage(state: ToolkitState) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useToolkit() {
  const [state, setState] = useState<ToolkitState>(emptyState);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setState(readStorage());
    setReady(true);
    const refresh = () => setState(readStorage());
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) refresh();
    };
    window.addEventListener(CHANGE_EVENT, refresh);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(CHANGE_EVENT, refresh);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const update = useCallback((recipe: (current: ToolkitState) => ToolkitState) => {
    const next = recipe(readStorage());
    try {
      writeStorage(next);
    } catch {
      // Ignore quota and private-mode failures; the in-memory view still updates.
    }
    setState(next);
  }, []);

  const setDisplayName = useCallback(
    (value: string) => {
      const displayName = cleanDisplayName(value);
      if (!displayName) return false;
      update((current) => ({ ...current, profile: { displayName } }));
      return true;
    },
    [update],
  );

  const completeStep = useCallback(
    (moduleId: string, stepId: string) => {
      const key = stepKey(moduleId, stepId);
      update((current) => ({
        ...current,
        completedSteps: {
          ...current.completedSteps,
          [key]: current.completedSteps[key] ?? new Date().toISOString(),
        },
      }));
    },
    [update],
  );

  const saveQuiz = useCallback(
    (moduleId: string, stepId: string, optionId: string, correct: boolean) => {
      const key = stepKey(moduleId, stepId);
      const answeredAt = new Date().toISOString();
      update((current) => ({
        ...current,
        quizzes: { ...current.quizzes, [key]: { optionId, correct, answeredAt } },
        completedSteps: {
          ...current.completedSteps,
          [key]: current.completedSteps[key] ?? answeredAt,
        },
      }));
    },
    [update],
  );

  const saveReflection = useCallback(
    (moduleId: string, stepId: string, text: string) => {
      const key = stepKey(moduleId, stepId);
      const savedAt = new Date().toISOString();
      update((current) => ({
        ...current,
        reflections: { ...current.reflections, [key]: { text, savedAt } },
        completedSteps: {
          ...current.completedSteps,
          [key]: current.completedSteps[key] ?? savedAt,
        },
      }));
    },
    [update],
  );

  const saveScenario = useCallback(
    (
      scenarioId: string,
      patch: Partial<ToolkitState["scenarios"][string]> & { complete?: boolean },
    ) => {
      update((current) => {
        const previous = current.scenarios[scenarioId] ?? {
          note: "",
          flagged: [],
          improvedDraft: "",
          revealed: false,
          completedAt: null,
        };
        const completedAt = patch.complete
          ? previous.completedAt ?? new Date().toISOString()
          : patch.completedAt !== undefined
            ? patch.completedAt
            : previous.completedAt;
        const nextAttempt = {
          note: patch.note ?? previous.note,
          flagged: patch.flagged ?? previous.flagged,
          improvedDraft: patch.improvedDraft ?? previous.improvedDraft,
          revealed: patch.revealed ?? previous.revealed,
          completedAt,
        };
        return {
          ...current,
          scenarios: { ...current.scenarios, [scenarioId]: nextAttempt },
        };
      });
    },
    [update],
  );

  const resetProgress = useCallback(() => {
    update((current) => ({
      ...emptyState,
      profile: current.profile,
    }));
  }, [update]);

  return {
    state,
    ready,
    setDisplayName,
    completeStep,
    saveQuiz,
    saveReflection,
    saveScenario,
    resetProgress,
  };
}

export type { RiskCategory };
