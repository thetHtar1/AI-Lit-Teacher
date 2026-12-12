import courseData from "@/data/course.json";

export type QuizQuestion = {
  question: string;
  correct: string;
  distractors: [string, string];
  why: string;
};

export type CourseModule = {
  id: string;
  icon: string;
  title: string;
  short: string;
  description: string;
  lessons: [string, string];
  tip: string;
  before: string;
  after: string;
  practice: [string, string];
  quiz: [QuizQuestion, QuizQuestion, QuizQuestion];
};

export type Course = {
  schemaVersion: 1;
  title: string;
  hubName: string;
  hubTagline: string;
  courseLabel: string;
  durationLabel: string;
  heroEyebrow: string;
  heroSummary: string;
  onboardingTitle: string;
  onboardingSummary: string;
  onboardingLead: string;
  matches: { problem: string; solution: string }[];
  modules: CourseModule[];
};

export const course = courseData as Course;

export const MODULE_TONES = [
  "bg-blue-50 text-brand",
  "bg-indigo-50 text-indigo-800",
  "bg-cyan-50 text-cyan-800",
  "bg-amber-50 text-amber-900",
  "bg-teal-50 text-teal-800",
  "bg-violet-50 text-violet-800",
  "bg-rose-50 text-rose-800",
] as const;

export function lessonKey(moduleIndex: number, lessonIndex: number): string {
  return `${moduleIndex}-${lessonIndex}`;
}

export function moduleIndexById(id: string): number {
  return course.modules.findIndex((module) => module.id === id);
}
