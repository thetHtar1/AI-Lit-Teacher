import { lessonCounts, lessonKey } from "@/lib/course";

export const STORAGE_KEY = "classwise-learning-hub:v1";
export const ONBOARDING_BADGE_COUNT = 4;

export type Progress = {
  version: 1;
  doneLessons: string[];
  scores: Record<string, number>;
  resume: [number, number];
  badges: number[];
};

function lessonsIn(moduleIndex: number): string[] {
  return Array.from({ length: lessonCounts[moduleIndex] ?? 0 }, (_, lesson) => lessonKey(moduleIndex, lesson));
}

/** First-visit progress, with the first two modules finished so the hub opens on module 3. */
export const previewProgress: Progress = {
  version: 1,
  doneLessons: [...lessonsIn(0), ...lessonsIn(1)],
  scores: { "0": 100, "1": 100 },
  resume: [2, 0],
  badges: [],
};

export type CourseSnapshot = {
  completedModules: number;
  total: number;
  totalDone: number;
  percent: number;
  onboardingDone: boolean;
  finishedCourse: boolean;
  currentModule: number;
  currentLesson: number;
  resumeQuiz: boolean;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function pendingLesson(progress: Progress, moduleIndex: number, lessonCount: number): number {
  for (let lesson = 0; lesson < lessonCount; lesson += 1) {
    if (!progress.doneLessons.includes(lessonKey(moduleIndex, lesson))) return lesson;
  }
  return -1;
}

export function isModuleComplete(progress: Progress, moduleIndex: number, lessonCount: number): boolean {
  return pendingLesson(progress, moduleIndex, lessonCount) === -1 && progress.scores[String(moduleIndex)] !== undefined;
}

export function emptyProgress(): Progress {
  return { version: 1, doneLessons: [], scores: {}, resume: [0, 0], badges: [] };
}

export function courseSnapshot(
  progress: Progress,
  lessonCounts: number[],
  options?: { includeOnboarding?: boolean },
): CourseSnapshot {
  const moduleCount = lessonCounts.length;
  const includeOnboarding = options?.includeOnboarding !== false;
  const completed = (moduleIndex: number) => isModuleComplete(progress, moduleIndex, lessonCounts[moduleIndex] ?? 0);
  const completedModules = lessonCounts.filter((_, index) => completed(index)).length;
  const onboardingDone = progress.badges.length >= ONBOARDING_BADGE_COUNT;
  const total = moduleCount + (includeOnboarding ? 1 : 0);
  const totalDone = completedModules + (includeOnboarding ? Number(onboardingDone) : 0);
  const resumeModule = progress.resume[0];
  const firstOpen = lessonCounts.findIndex((_, index) => !completed(index));
  const currentModule = completed(resumeModule)
    ? (firstOpen + moduleCount) % moduleCount
    : resumeModule;
  const nextLesson = pendingLesson(progress, currentModule, lessonCounts[currentModule] ?? 0);
  const resumeLessonKey = lessonKey(currentModule, progress.resume[1]);
  const currentLesson =
    nextLesson < 0
      ? 0
      : currentModule === resumeModule && !progress.doneLessons.includes(resumeLessonKey)
        ? progress.resume[1]
        : nextLesson;

  return {
    completedModules,
    total,
    totalDone,
    percent: Math.round((totalDone / total) * 100),
    onboardingDone,
    finishedCourse: totalDone === total,
    currentModule,
    currentLesson,
    resumeQuiz: nextLesson === -1 && completedModules < moduleCount,
  };
}

export function markLessonComplete(progress: Progress, moduleIndex: number, lessonIndex: number): Progress {
  const key = lessonKey(moduleIndex, lessonIndex);
  if (progress.doneLessons.includes(key)) return progress;
  return {
    ...progress,
    doneLessons: [...progress.doneLessons, key],
    resume: [moduleIndex, lessonIndex],
  };
}

export function recordQuizScore(progress: Progress, moduleIndex: number, score: number): Progress {
  const key = String(moduleIndex);
  const previous = progress.scores[key] ?? 0;
  return {
    ...progress,
    scores: { ...progress.scores, [key]: Math.max(previous, score) },
    resume: [moduleIndex, 0],
  };
}

export function earnBadge(progress: Progress, badgeIndex: number): Progress {
  if (progress.badges.includes(badgeIndex)) return progress;
  return { ...progress, badges: [...progress.badges, badgeIndex] };
}

export function moduleChecklist(progress: Progress, moduleIndex: number, lessonCount: number) {
  const lessonsDone = Array.from({ length: lessonCount }, (_, lesson) =>
    progress.doneLessons.includes(lessonKey(moduleIndex, lesson)),
  ).filter(Boolean).length;
  const quizTaken = progress.scores[String(moduleIndex)] !== undefined;
  const steps = lessonCount + 1;
  return {
    lessonsDone,
    lessonCount,
    quizTaken,
    bestScore: quizTaken ? progress.scores[String(moduleIndex)] : undefined,
    percent: Math.round(((lessonsDone + Number(quizTaken)) / steps) * 100),
  };
}

export function sanitizeProgress(value: unknown, counts: number[]): Progress | null {
  if (!isRecord(value) || value.version !== 1) return null;
  const moduleCount = counts.length;
  const doneLessons = Array.isArray(value.doneLessons)
    ? value.doneLessons.filter((key): key is string => {
        if (typeof key !== "string") return false;
        const [moduleRaw, lessonRaw] = key.split("-");
        const moduleIndex = Number(moduleRaw);
        const lessonIndex = Number(lessonRaw);
        return (
          Number.isInteger(moduleIndex) &&
          Number.isInteger(lessonIndex) &&
          moduleIndex >= 0 &&
          moduleIndex < moduleCount &&
          lessonIndex >= 0 &&
          lessonIndex < (counts[moduleIndex] ?? 0) &&
          key === lessonKey(moduleIndex, lessonIndex)
        );
      })
    : [];

  const scores: Record<string, number> = {};
  if (isRecord(value.scores)) {
    for (const [key, score] of Object.entries(value.scores)) {
      const moduleIndex = Number(key);
      if (!Number.isInteger(moduleIndex) || moduleIndex < 0 || moduleIndex >= moduleCount) continue;
      if (typeof score !== "number" || !Number.isFinite(score)) continue;
      scores[String(moduleIndex)] = Math.max(0, Math.min(100, Math.round(score)));
    }
  }

  const resumeRaw = Array.isArray(value.resume) ? value.resume : [];
  const resumeModule = Number(resumeRaw[0]);
  const resumeLesson = Number(resumeRaw[1]);
  const safeModule = Number.isInteger(resumeModule) && resumeModule >= 0 && resumeModule < moduleCount ? resumeModule : 0;
  const resume: [number, number] = [
    safeModule,
    Number.isInteger(resumeLesson) && resumeLesson >= 0 && resumeLesson < (counts[safeModule] ?? 0) ? resumeLesson : 0,
  ];

  const badges = Array.isArray(value.badges)
    ? [...new Set(value.badges.filter((badge): badge is number => (
        typeof badge === "number" && Number.isInteger(badge) && badge >= 0 && badge < ONBOARDING_BADGE_COUNT
      )))]
    : [];

  return { version: 1, doneLessons, scores, resume, badges };
}

export function loadProgress(raw: string | null, counts: number[]): Progress {
  if (!raw) return previewProgress;
  try {
    return sanitizeProgress(JSON.parse(raw), counts) ?? previewProgress;
  } catch {
    return previewProgress;
  }
}

export type HubSpec = {
  id: string;
  lessonCounts: number[];
  opening: Progress;
};

export function loadHub(raw: string | null, specs: HubSpec[]): Record<string, Progress> {
  const hub = Object.fromEntries(specs.map((spec) => [spec.id, spec.opening]));
  if (!raw) return hub;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return hub;
  }
  if (!isRecord(parsed)) return hub;
  if (parsed.version === 1 && Array.isArray(parsed.doneLessons) && specs[0]) {
    const clean = sanitizeProgress(parsed, specs[0].lessonCounts);
    if (clean) hub[specs[0].id] = clean;
    return hub;
  }
  if (parsed.version === 2 && isRecord(parsed.courses)) {
    for (const spec of specs) {
      const clean = sanitizeProgress(parsed.courses[spec.id], spec.lessonCounts);
      if (clean) hub[spec.id] = clean;
    }
  }
  return hub;
}
