import "server-only";

import fs from "node:fs";
import path from "node:path";
import { isSafeMediaKey } from "@/lib/media-key";
import {
  GRADE_BANDS,
  RISK_CATEGORIES,
  SCHEMA_VERSION,
  SEVERITIES,
  type ContentStep,
  type CourseMeta,
  type CourseModule,
  type CredentialDefinition,
  type GradeBand,
  type Keyword,
  type ModuleStep,
  type QuizStep,
  type ReflectionStep,
  type RiskCategory,
  type RiskFlag,
  type Scenario,
  type ScenarioStep,
  type Severity,
  type ToolkitData,
} from "@/lib/types";

export class ContentError extends Error {
  readonly details: string[];

  constructor(details: string[]) {
    super(details.join("\n"));
    this.name = "ContentError";
    this.details = details;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function fail(errors: string[], message: string) {
  errors.push(message);
}

function readText(value: unknown, label: string, errors: string[]): string {
  if (typeof value !== "string" || value.trim() === "") {
    fail(errors, `${label} must be a non-empty string.`);
    return "";
  }
  return value.replace(/\r\n/g, "\n").trim();
}

function readOptionalText(value: unknown, label: string, errors: string[]): string | undefined {
  if (value == null || value === "") return undefined;
  if (typeof value !== "string") {
    fail(errors, `${label} must be a string.`);
    return undefined;
  }
  const text = value.replace(/\r\n/g, "\n").trim();
  return text || undefined;
}

function readId(value: unknown, label: string, errors: string[]): string {
  const id = readText(value, label, errors);
  if (id && /\s/.test(id)) {
    fail(errors, `${label} cannot contain spaces. Use a kebab-case id such as "check-the-facts".`);
  }
  return id;
}

function readPositiveInt(value: unknown, label: string, errors: string[]): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1) {
    fail(errors, `${label} must be a whole number of 1 or more.`);
    return 1;
  }
  return value;
}

function readBoolean(value: unknown, label: string, errors: string[]): boolean {
  if (typeof value !== "boolean") {
    fail(errors, `${label} must be true or false.`);
    return false;
  }
  return value;
}

function readStringList(value: unknown, label: string, errors: string[]): string[] {
  if (!Array.isArray(value) || value.length === 0) {
    fail(errors, `${label} must be a non-empty array of strings.`);
    return [];
  }
  return value.map((item, index) => readText(item, `${label}[${index}]`, errors)).filter(Boolean);
}

function readImageKey(value: unknown, label: string, errors: string[]): string | undefined {
  if (value == null || value === "") return undefined;
  if (typeof value !== "string") {
    fail(errors, `${label} must be a string object key such as "covers/photo.jpg".`);
    return undefined;
  }
  const key = value.trim();
  if (!isSafeMediaKey(key)) {
    fail(errors, `${label} must be a relative key with no ".." (example: covers/photo.jpg).`);
    return undefined;
  }
  return key;
}

function readGradeBand(value: unknown, label: string, errors: string[]): GradeBand | null {
  if (typeof value === "string" && (GRADE_BANDS as readonly string[]).includes(value)) {
    return value as GradeBand;
  }
  fail(errors, `${label} must be one of: ${GRADE_BANDS.join(", ")}.`);
  return null;
}

function readGradeBands(value: unknown, label: string, errors: string[]): GradeBand[] {
  if (!Array.isArray(value) || value.length === 0) {
    fail(errors, `${label} must list at least one of: ${GRADE_BANDS.join(", ")}.`);
    return [];
  }
  return value
    .map((item, index) => readGradeBand(item, `${label}[${index}]`, errors))
    .filter((band): band is GradeBand => band !== null);
}

function readKeywords(value: unknown, label: string, errors: string[]): Keyword[] {
  if (!Array.isArray(value) || value.length === 0) {
    fail(errors, `${label} must be a non-empty array of { "match", "label" }.`);
    return [];
  }
  const keywords: Keyword[] = [];
  value.forEach((item, index) => {
    if (!isRecord(item)) {
      fail(errors, `${label}[${index}] must be an object with "match" and "label".`);
      return;
    }
    const match = readText(item.match, `${label}[${index}].match`, errors).toLowerCase();
    const labelText = readText(item.label, `${label}[${index}].label`, errors);
    if (match && labelText) keywords.push({ match, label: labelText });
  });
  return keywords;
}

function readAside(value: unknown, label: string, errors: string[]): ContentStep["aside"] {
  if (value == null) return undefined;
  if (!isRecord(value)) {
    fail(errors, `${label} must be an object with "title" and "text".`);
    return undefined;
  }
  const title = readText(value.title, `${label}.title`, errors);
  const text = readText(value.text, `${label}.text`, errors);
  if (!title || !text) return undefined;
  return { title, text };
}

function readStep(value: unknown, label: string, errors: string[]): ModuleStep | null {
  if (!isRecord(value)) {
    fail(errors, `${label} must be an object.`);
    return null;
  }
  const id = readId(value.id, `${label}.id`, errors);
  const title = readText(value.title, `${label}.title`, errors);
  const type = value.type;
  if (type === "content") {
    const step: ContentStep = {
      id,
      type,
      title,
      paragraphs: readStringList(value.paragraphs, `${label}.paragraphs`, errors),
      imageKey: readImageKey(value.imageKey, `${label}.imageKey`, errors),
      aside: readAside(value.aside, `${label}.aside`, errors),
    };
    return step;
  }
  if (type === "scenario") {
    const step: ScenarioStep = {
      id,
      type,
      title,
      scenarioId: readId(value.scenarioId, `${label}.scenarioId`, errors),
      intro: readOptionalText(value.intro, `${label}.intro`, errors),
    };
    return step;
  }
  if (type === "quiz") {
    if (!Array.isArray(value.options) || value.options.length < 2) {
      fail(errors, `${label}.options must contain at least two choices.`);
    }
    const options = Array.isArray(value.options)
      ? value.options.map((option, index) => {
          if (!isRecord(option)) {
            fail(errors, `${label}.options[${index}] must be an object with "id" and "text".`);
            return { id: "", text: "" };
          }
          return {
            id: readId(option.id, `${label}.options[${index}].id`, errors),
            text: readText(option.text, `${label}.options[${index}].text`, errors),
          };
        })
      : [];
    const ids = options.map((option) => option.id).filter(Boolean);
    if (new Set(ids).size !== ids.length) {
      fail(errors, `${label}.options contains a duplicate id.`);
    }
    const correctOptionId = readId(value.correctOptionId, `${label}.correctOptionId`, errors);
    if (correctOptionId && !ids.includes(correctOptionId)) {
      fail(errors, `${label}.correctOptionId does not match an option id.`);
    }
    const step: QuizStep = {
      id,
      type,
      title,
      question: readText(value.question, `${label}.question`, errors),
      options: options.filter((option) => option.id && option.text),
      correctOptionId,
      explanation: readText(value.explanation, `${label}.explanation`, errors),
    };
    return step;
  }
  if (type === "reflection") {
    const step: ReflectionStep = {
      id,
      type,
      title,
      prompt: readText(value.prompt, `${label}.prompt`, errors),
      guidance: readOptionalText(value.guidance, `${label}.guidance`, errors),
    };
    return step;
  }
  fail(errors, `${label}.type must be one of: content, scenario, quiz, reflection.`);
  return null;
}

function readModule(value: unknown, label: string, errors: string[]): CourseModule | null {
  if (!isRecord(value)) {
    fail(errors, `${label} must be an object.`);
    return null;
  }
  if (!Array.isArray(value.steps) || value.steps.length === 0) {
    fail(errors, `${label}.steps must contain at least one step.`);
  }
  const steps = Array.isArray(value.steps)
    ? value.steps
        .map((step, index) => readStep(step, `${label}.steps[${index}]`, errors))
        .filter((step): step is ModuleStep => step !== null)
    : [];
  const stepIds = steps.map((step) => step.id).filter(Boolean);
  if (new Set(stepIds).size !== stepIds.length) {
    fail(errors, `${label}.steps contains a duplicate id.`);
  }
  return {
    id: readId(value.id, `${label}.id`, errors),
    title: readText(value.title, `${label}.title`, errors),
    summary: readText(value.summary, `${label}.summary`, errors),
    focus: readText(value.focus, `${label}.focus`, errors),
    gradeBands: readGradeBands(value.gradeBands, `${label}.gradeBands`, errors),
    topics: readStringList(value.topics, `${label}.topics`, errors),
    keywords: readKeywords(value.keywords, `${label}.keywords`, errors),
    estimatedMinutes: readPositiveInt(value.estimatedMinutes, `${label}.estimatedMinutes`, errors),
    imageKey: readImageKey(value.imageKey, `${label}.imageKey`, errors),
    objectives: readStringList(value.objectives, `${label}.objectives`, errors),
    steps,
  };
}

function readCredential(value: unknown, errors: string[]): CredentialDefinition {
  if (!isRecord(value)) {
    fail(errors, "data/courses.json credential must be an object.");
    return { id: "", title: "", requiredScenarios: 6, summary: "" };
  }
  return {
    id: readId(value.id, "data/courses.json credential.id", errors),
    title: readText(value.title, "data/courses.json credential.title", errors),
    requiredScenarios: readPositiveInt(
      value.requiredScenarios,
      "data/courses.json credential.requiredScenarios",
      errors,
    ),
    summary: readText(value.summary, "data/courses.json credential.summary", errors),
  };
}

function readFlag(value: unknown, label: string, errors: string[]): RiskFlag | null {
  if (!isRecord(value)) {
    fail(errors, `${label} must be an object.`);
    return null;
  }
  const category = value.category;
  if (typeof category !== "string" || !(RISK_CATEGORIES as readonly string[]).includes(category)) {
    fail(errors, `${label}.category must be one of: ${RISK_CATEGORIES.join(", ")}.`);
  }
  const severity = value.severity;
  if (typeof severity !== "string" || !(SEVERITIES as readonly string[]).includes(severity)) {
    fail(errors, `${label}.severity must be one of: ${SEVERITIES.join(", ")}.`);
  }
  return {
    category: (RISK_CATEGORIES as readonly string[]).includes(String(category))
      ? (category as RiskCategory)
      : "hallucination",
    severity: (SEVERITIES as readonly string[]).includes(String(severity))
      ? (severity as Severity)
      : "medium",
    excerpt: readOptionalText(value.excerpt, `${label}.excerpt`, errors),
    explanation: readText(value.explanation, `${label}.explanation`, errors),
    fix: readText(value.fix, `${label}.fix`, errors),
  };
}

function readScenario(value: unknown, label: string, errors: string[]): Scenario | null {
  if (!isRecord(value)) {
    fail(errors, `${label} must be an object.`);
    return null;
  }
  if (!isRecord(value.sideBySide)) {
    fail(errors, `${label}.sideBySide must be an object with rawLabel, improvedLabel, and notes.`);
  }
  if (!isRecord(value.practice)) {
    fail(errors, `${label}.practice must be an object with prompt and placeholder.`);
  }
  const side = isRecord(value.sideBySide) ? value.sideBySide : {};
  const practice = isRecord(value.practice) ? value.practice : {};
  const gradeBand = readGradeBand(value.gradeBand, `${label}.gradeBand`, errors);
  const flags = Array.isArray(value.riskFlags)
    ? value.riskFlags
        .map((flag, index) => readFlag(flag, `${label}.riskFlags[${index}]`, errors))
        .filter((flag): flag is RiskFlag => flag !== null)
    : [];
  if (!Array.isArray(value.riskFlags) || value.riskFlags.length === 0) {
    fail(errors, `${label}.riskFlags must contain at least one flag.`);
  }
  return {
    id: readId(value.id, `${label}.id`, errors),
    moduleId: readId(value.moduleId, `${label}.moduleId`, errors),
    title: readText(value.title, `${label}.title`, errors),
    gradeBand: gradeBand ?? "6-8",
    subject: readText(value.subject, `${label}.subject`, errors),
    estimatedMinutes: readPositiveInt(value.estimatedMinutes, `${label}.estimatedMinutes`, errors),
    imageKey: readImageKey(value.imageKey, `${label}.imageKey`, errors),
    context: readText(value.context, `${label}.context`, errors),
    teacherPrompt: readText(value.teacherPrompt, `${label}.teacherPrompt`, errors),
    rawOutput: readText(value.rawOutput, `${label}.rawOutput`, errors),
    improvedOutput: readText(value.improvedOutput, `${label}.improvedOutput`, errors),
    riskFlags: flags,
    sideBySide: {
      rawLabel: readText(side.rawLabel, `${label}.sideBySide.rawLabel`, errors),
      improvedLabel: readText(side.improvedLabel, `${label}.sideBySide.improvedLabel`, errors),
      notes: readStringList(side.notes, `${label}.sideBySide.notes`, errors),
    },
    practice: {
      prompt: readText(practice.prompt, `${label}.practice.prompt`, errors),
      placeholder: readText(practice.placeholder, `${label}.practice.placeholder`, errors),
    },
  };
}

function readJsonFile(relativePath: string): { value?: unknown; error?: string } {
  const fullPath = path.join(process.cwd(), relativePath);
  let raw: string;
  try {
    raw = fs.readFileSync(fullPath, "utf8");
  } catch {
    return { error: `Could not read ${relativePath}. Add the file at the project root.` };
  }
  try {
    return { value: JSON.parse(raw) as unknown };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Parse error";
    return { error: `${relativePath} is not valid JSON (${message}).` };
  }
}

export function loadToolkit(): ToolkitData {
  const errors: string[] = [];
  const coursesFile = readJsonFile("data/courses.json");
  const scenariosFile = readJsonFile("data/scenarios.json");
  if (coursesFile.error) errors.push(coursesFile.error);
  if (scenariosFile.error) errors.push(scenariosFile.error);
  if (!coursesFile.value || !scenariosFile.value) {
    throw new ContentError(errors);
  }

  if (!isRecord(coursesFile.value)) {
    fail(errors, "data/courses.json must be a JSON object.");
  }
  if (!isRecord(scenariosFile.value)) {
    fail(errors, "data/scenarios.json must be a JSON object.");
  }
  const courses = isRecord(coursesFile.value) ? coursesFile.value : {};
  const scenariosRaw = isRecord(scenariosFile.value) ? scenariosFile.value : {};

  if (courses.schemaVersion !== SCHEMA_VERSION) {
    fail(errors, `data/courses.json schemaVersion must be ${SCHEMA_VERSION}.`);
  }
  if (scenariosRaw.schemaVersion !== SCHEMA_VERSION) {
    fail(errors, `data/scenarios.json schemaVersion must be ${SCHEMA_VERSION}.`);
  }

  const modules = Array.isArray(courses.modules)
    ? courses.modules
        .map((module, index) => readModule(module, `data/courses.json modules[${index}]`, errors))
        .filter((module): module is CourseModule => module !== null)
    : [];
  if (!Array.isArray(courses.modules) || courses.modules.length === 0) {
    fail(errors, "data/courses.json modules must contain at least one module.");
  }

  const scenarios = Array.isArray(scenariosRaw.scenarios)
    ? scenariosRaw.scenarios
        .map((scenario, index) => readScenario(scenario, `data/scenarios.json scenarios[${index}]`, errors))
        .filter((scenario): scenario is Scenario => scenario !== null)
    : [];
  if (!Array.isArray(scenariosRaw.scenarios) || scenariosRaw.scenarios.length === 0) {
    fail(errors, "data/scenarios.json scenarios must contain at least one scenario.");
  }

  const moduleIds = modules.map((module) => module.id).filter(Boolean);
  if (new Set(moduleIds).size !== moduleIds.length) {
    fail(errors, "data/courses.json contains a duplicate module id.");
  }
  const scenarioIds = scenarios.map((scenario) => scenario.id).filter(Boolean);
  if (new Set(scenarioIds).size !== scenarioIds.length) {
    fail(errors, "data/scenarios.json contains a duplicate scenario id.");
  }

  const moduleIdSet = new Set(moduleIds);
  const scenarioById = new Map(scenarios.map((scenario) => [scenario.id, scenario]));
  for (const scenario of scenarios) {
    if (scenario.moduleId && !moduleIdSet.has(scenario.moduleId)) {
      fail(
        errors,
        `data/scenarios.json scenario "${scenario.id}" points at unknown moduleId "${scenario.moduleId}".`,
      );
    }
  }
  for (const module of modules) {
    for (const step of module.steps) {
      if (step.type !== "scenario") continue;
      const scenario = scenarioById.get(step.scenarioId);
      if (!scenario) {
        fail(
          errors,
          `data/courses.json module "${module.id}" step "${step.id}" references unknown scenarioId "${step.scenarioId}".`,
        );
        continue;
      }
      if (scenario.moduleId !== module.id) {
        fail(
          errors,
          `data/courses.json module "${module.id}" step "${step.id}" uses scenario "${scenario.id}", which belongs to module "${scenario.moduleId}".`,
        );
      }
    }
  }

  const meta: CourseMeta = {
    schemaVersion: SCHEMA_VERSION,
    title: readText(courses.title, "data/courses.json title", errors),
    sample: readBoolean(courses.sample, "data/courses.json sample", errors),
    about: typeof courses.about === "string" ? courses.about.trim() : "",
    credential: readCredential(courses.credential, errors),
  };
  if (courses.about != null && typeof courses.about !== "string") {
    fail(errors, "data/courses.json about must be a string.");
  }

  if (errors.length > 0) throw new ContentError(errors);

  return { meta, modules, scenarios };
}

export function tryLoadToolkit():
  | { ok: true; data: ToolkitData }
  | { ok: false; details: string[] } {
  try {
    return { ok: true, data: loadToolkit() };
  } catch (error) {
    if (error instanceof ContentError) return { ok: false, details: error.details };
    const message = error instanceof Error ? error.message : "Could not read the course files.";
    return { ok: false, details: [message] };
  }
}
