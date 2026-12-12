/**
 * Course and scenario schema (version 1).
 *
 * These types are the contract for `data/courses.json` and `data/scenarios.json`.
 * The README documents every field for editors who are replacing the sample courses.
 */

export const SCHEMA_VERSION = 1;

export const GRADE_BANDS = ["K-2", "3-5", "6-8", "9-12"] as const;
export type GradeBand = (typeof GRADE_BANDS)[number];

export const STEP_TYPES = ["content", "scenario", "quiz", "reflection"] as const;
export type StepType = (typeof STEP_TYPES)[number];

export const RISK_CATEGORIES = ["bias", "hallucination", "pedagogical", "equity"] as const;
export type RiskCategory = (typeof RISK_CATEGORIES)[number];

export const SEVERITIES = ["low", "medium", "high"] as const;
export type Severity = (typeof SEVERITIES)[number];

/** A matching term. `match` is a case-insensitive prefix; `label` is shown to the teacher. */
export interface Keyword {
  match: string;
  label: string;
}

export interface CredentialDefinition {
  id: string;
  title: string;
  /** Completed scenarios required to earn the mark. The sample uses 6 (intended range 5–7). */
  requiredScenarios: number;
  summary: string;
}

export interface ContentStep {
  id: string;
  type: "content";
  title: string;
  paragraphs: string[];
  imageKey?: string;
  aside?: { title: string; text: string };
}

export interface ScenarioStep {
  id: string;
  type: "scenario";
  title: string;
  scenarioId: string;
  intro?: string;
}

export interface QuizOption {
  id: string;
  text: string;
}

export interface QuizStep {
  id: string;
  type: "quiz";
  title: string;
  question: string;
  options: QuizOption[];
  correctOptionId: string;
  explanation: string;
}

export interface ReflectionStep {
  id: string;
  type: "reflection";
  title: string;
  prompt: string;
  guidance?: string;
}

export type ModuleStep = ContentStep | ScenarioStep | QuizStep | ReflectionStep;

export interface CourseModule {
  id: string;
  title: string;
  summary: string;
  /** Short label such as "Factual accuracy". */
  focus: string;
  gradeBands: GradeBand[];
  /** Teacher-facing topic chips. Not used as the search index by themselves. */
  topics: string[];
  keywords: Keyword[];
  estimatedMinutes: number;
  /** Object key in the MinIO bucket, for example `covers/check-the-facts.svg`. */
  imageKey?: string;
  objectives: string[];
  steps: ModuleStep[];
}

export interface RiskFlag {
  category: RiskCategory;
  severity: Severity;
  /** Optional quote from the raw output. */
  excerpt?: string;
  explanation: string;
  /** What to do instead. */
  fix: string;
}

export interface SideBySide {
  rawLabel: string;
  improvedLabel: string;
  /** What changed between the raw output and the improved output, and why. */
  notes: string[];
}

export interface Scenario {
  id: string;
  moduleId: string;
  title: string;
  gradeBand: GradeBand;
  subject: string;
  estimatedMinutes: number;
  imageKey?: string;
  /** The classroom situation, written to the teacher. */
  context: string;
  /** What the teacher asked the AI tool. */
  teacherPrompt: string;
  /** The flawed model output. Plain text, not HTML. */
  rawOutput: string;
  /** A revised version a teacher could actually use. Plain text, not HTML. */
  improvedOutput: string;
  riskFlags: RiskFlag[];
  sideBySide: SideBySide;
  practice: {
    prompt: string;
    placeholder: string;
  };
}

export interface CourseMeta {
  schemaVersion: typeof SCHEMA_VERSION;
  title: string;
  /** When true, the UI says these modules are sample content. */
  sample: boolean;
  about: string;
  credential: CredentialDefinition;
}

export interface ToolkitData {
  meta: CourseMeta;
  modules: CourseModule[];
  scenarios: Scenario[];
}

export interface ModuleSummary {
  id: string;
  title: string;
  summary: string;
  focus: string;
  gradeBands: GradeBand[];
  topics: string[];
  keywords: Keyword[];
  estimatedMinutes: number;
  imageKey?: string;
  objectives: string[];
  stepCount: number;
  scenarioCount: number;
}

export interface ScenarioHint {
  moduleId: string;
  title: string;
  subject: string;
  context: string;
}

export interface ScenarioMeta {
  id: string;
  title: string;
  moduleId: string;
  moduleTitle: string;
  stepId: string | null;
  subject: string;
  gradeBand: GradeBand;
  estimatedMinutes: number;
}

/** Browser-only progress. Stored under `fellow-teacher-toolkit:v1`. */
export interface ScenarioAttempt {
  note: string;
  flagged: RiskCategory[];
  improvedDraft: string;
  revealed: boolean;
  completedAt: string | null;
}

export interface QuizAnswer {
  optionId: string;
  correct: boolean;
  answeredAt: string;
}

export interface ReflectionEntry {
  text: string;
  savedAt: string;
}

export interface ToolkitState {
  version: 1;
  profile: { displayName: string } | null;
  /** Keyed by `${moduleId}:${stepId}` → ISO timestamp. Scenario steps are not stored here. */
  completedSteps: Record<string, string>;
  scenarios: Record<string, ScenarioAttempt>;
  quizzes: Record<string, QuizAnswer>;
  reflections: Record<string, ReflectionEntry>;
}
