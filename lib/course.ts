import courseFile from "@/data/course.json";

export type QuizQuestion = {
  question: string;
  correct: string;
  distractors: [string, string];
  why: string;
};

export type LessonBlock = {
  label: string;
  text: string;
};

export type CourseModule = {
  id: string;
  icon: string;
  title: string;
  short: string;
  purpose: string;
  painPoint: string;
  support: string;
  description: string;
  lessons: string[];
  lessonBlocks: LessonBlock[][];
  tip: string;
  before: string;
  after: string;
  practice: string[];
  quiz: [QuizQuestion, QuizQuestion, QuizQuestion];
};

export type Course = {
  id: string;
  title: string;
  purpose: string;
  overallGoal: string;
  outcome: string;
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

type Step = Record<string, unknown>;

type SourceModule = {
  id: string;
  title: string;
  purpose: string;
  teacherPainPoint: string;
  detailedProcess: Record<string, Step>;
  teacherSupport: string;
};

type SourceCourse = {
  course: {
    id: string;
    title: string;
    purpose: string;
    overallGoal: string;
    modules: SourceModule[];
    courseOutcome: string;
  };
};

export const sourceCourse = courseFile as unknown as SourceCourse;

const ICONS = ["spark", "home", "target", "clock", "layers", "book", "award"];

const FIELD_LABELS: Record<string, string> = {
  examples: "Examples",
  whyItFails: "Why it fails",
  formula: "Formula",
  explanation: "How it helps",
  before: "Before",
  after: "After",
  result: "Result",
  templateExample: "Template",
  benefit: "Benefit",
  steps: "Steps",
  type1: "Free-form chat",
  type2: "Structured tools",
  activities: "Activities",
  strategy: "Strategy",
  checklist: "Checklist",
  method: "Method",
  focus: "Focus",
  example: "Example",
  rule: "Rule",
  goodTasks: "Good tasks",
  avoidTasks: "Leave these to you",
  examplePrompt: "Example prompt",
  safePractice: "Safe practice",
  recommendedFormats: "Save as",
  decision: "Decision",
  principle: "Principle",
};

const QUIZZES: Record<string, [QuizQuestion, QuizQuestion, QuizQuestion]> = {
  "mod-1": [
    {
      question: "Which structure gives an AI tool a clear classroom request?",
      correct: "Role + Task + Context + Constraints + Format",
      distractors: ["A longer greeting and more exclamation marks", "The name of the AI tool"],
      why: "This structure gives the AI clear instructions so the first result is much closer to what the teacher needs.",
    },
    {
      question: "Why does “Make a lesson about fractions” produce a weak result?",
      correct: "Missing role, grade level, student needs, length, and format",
      distractors: ["The topic is too advanced for any class", "The teacher included too many examples"],
      why: "A short request leaves out the details the tool needs in order to draft usable material.",
    },
    {
      question: "What should a reusable template leave open for the teacher to fill in?",
      correct: "Grade, subject, task, topic, student needs, length, and format",
      distractors: ["Only the day of the week", "The school’s password"],
      why: "A template such as “You are a [grade] [subject] teacher” is ready to reuse once those blanks are filled.",
    },
  ],
  "mod-2": [
    {
      question: "What is the 3-step quick start for any AI tool?",
      correct: "Find the input, the generate button, and where results are saved",
      distractors: ["Open every menu before typing", "Create a new account for each class"],
      why: "Teachers start by finding the main input, the generate button, and the place results are saved or exported.",
    },
    {
      question: "How do free-form chat tools differ from structured classroom tools?",
      correct: "Free-form chat needs a strong prompt; structured tools use guided forms",
      distractors: ["Both tools finish the lesson without a teacher review", "Structured tools cannot export a result"],
      why: "Chat tools such as Grok, ChatGPT, and Claude are flexible but need strong prompts. Structured tools such as Mexty, MagicSchool, and Eduaide guide the output.",
    },
    {
      question: "What reduces the feeling of too many interface options?",
      correct: "Master one interface before adding another",
      distractors: ["Try every new tool in the same week", "Wait until the end of term to save any work"],
      why: "Focusing on one or two tools at the beginning keeps the interface learnable.",
    },
  ],
  "mod-3": [
    {
      question: "What does the 5-point review checklist ask you to check?",
      correct: "Accuracy, grade level, language, the learning objective, and a teacher-like voice",
      distractors: ["Only the page layout", "Only the number of questions"],
      why: "Every output should be factually accurate, at the right grade level, suitable in language, aligned to the objective, and natural.",
    },
    {
      question: "How can you keep an AI draft grounded in your lesson?",
      correct: "Paste your own text, standards, or examples into the prompt",
      distractors: ["Ask the tool to sound more certain", "Delete every source you already trust"],
      why: "The tool should work from your content instead of inventing information.",
    },
    {
      question: "Which follow-up improves one part of a draft?",
      correct: "Make the vocabulary simpler for 4th-grade readers and add one real-life example.",
      distractors: ["Repeat the same prompt unchanged", "Delete the learning objective"],
      why: "A targeted follow-up fixes a specific problem instead of starting the whole draft over.",
    },
  ],
  "mod-4": [
    {
      question: "What is the first-draft rule?",
      correct: "Use AI for the first draft, then complete the final version yourself",
      distractors: ["Let the tool publish the finished lesson", "Avoid AI for every repetitive task"],
      why: "AI covers about 60-70% of the work. The teacher always completes and personalizes the final version.",
    },
    {
      question: "Which tasks are a good fit for an AI first draft?",
      correct: "Leveled readings, quiz questions, lesson skeletons, differentiation, and rubrics",
      distractors: ["A deeply personal family letter", "A password for a student account"],
      why: "High-effort, repetitive classroom tasks are worth drafting with AI. Work that needs your unique voice from the start is not.",
    },
    {
      question: "What belongs in a light weekly workflow?",
      correct: "Generate materials early, edit lightly, and save reusable prompts",
      distractors: ["Rebuild every prompt from a blank page", "Review the draft only after it is shared"],
      why: "Generating early, making light edits, and saving prompts fits a real teaching week.",
    },
  ],
  "mod-5": [
    {
      question: "How can one prompt produce materials for different readers?",
      correct: "Ask for the same passage at 3rd-grade, 5th-grade, and 7th-grade reading levels",
      distractors: ["Ask for one version and lower the learning goal", "Request a different topic for each student"],
      why: "Several reading levels of the same passage support different learners without a new draft for each one.",
    },
    {
      question: "What can you request for multilingual learners?",
      correct: "Simple sentences or key vocabulary with definitions",
      distractors: ["A longer academic essay", "Fewer headings and longer paragraphs"],
      why: "Simplified language, vocabulary support, or a translation makes the same lesson easier to access.",
    },
    {
      question: "What should an accessibility review look for?",
      correct: "Clear headings, short paragraphs, and culturally appropriate examples",
      distractors: ["Only the font color of the title", "Only the number of pages"],
      why: "Clarity, structure, and inclusive examples make the material easier for more students to use.",
    },
  ],
  "mod-6": [
    {
      question: "What student information should stay out of an AI tool?",
      correct: "Names, grades, and other personal information",
      distractors: ["The lesson topic", "A general grade level such as 5th grade"],
      why: "Names, grades, and personal details do not belong in a prompt. A general description is enough.",
    },
    {
      question: "How should a free-plan limit change the work?",
      correct: "Generate the core materials first and save them outside the tool",
      distractors: ["Keep the only copy inside the chat", "Enter student records so the draft is specific"],
      why: "The most valuable tasks come first, and the result is saved outside the tool before the limit is reached.",
    },
    {
      question: "Where should an important result be copied right away?",
      correct: "Google Docs, PDF, or Word",
      distractors: ["A private student record", "Only the chat history"],
      why: "Exporting immediately keeps the material available after you leave the tool.",
    },
  ],
  "mod-7": [
    {
      question: "What is a sustainable way to start?",
      correct: "Practice one task and one tool for the first two weeks",
      distractors: ["Switch tools for every lesson", "Use AI for every part of the day at once"],
      why: "One task, such as leveled readings, and one tool is enough practice for the first two weeks.",
    },
    {
      question: "What belongs in a personal toolkit?",
      correct: "Two or three approaches that fit your teaching",
      distractors: ["Every new feature released this month", "A different prompt for every sentence"],
      why: "A small, reliable set of prompts and tools replaces constant switching.",
    },
    {
      question: "Who makes the final teaching decision?",
      correct: "The teacher. AI only assists.",
      distractors: ["The tool with the longest answer", "Whoever generated the first draft"],
      why: "AI assists. The teacher decides. Keep a practice only when it actually saves time.",
    },
  ],
};

function asText(value: unknown): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value) && value.every((item) => typeof item === "string")) return value.join(" ");
  return "";
}

function blocksFor(step: Step): LessonBlock[] {
  return Object.entries(step)
    .filter(([key]) => key !== "action")
    .map(([key, value]) => ({
      label: FIELD_LABELS[key] ?? key,
      text: asText(value),
    }))
    .filter((block) => block.text.length > 0);
}

function pairFrom(module: SourceModule, blocks: LessonBlock[][]): { before: string; after: string } {
  const flat = blocks.flat();
  const before = flat.find((block) => block.label === "Before")?.text;
  const after = flat.find((block) => block.label === "After")?.text;
  if (before && after) return { before, after };
  const preferred = ["Principle", "Example prompt", "Safe practice", "Formula", "Example", "Steps", "Rule"];
  const concrete = preferred
    .map((label) => flat.find((block) => block.label === label)?.text)
    .find((text) => text);
  return {
    before: module.teacherPainPoint,
    after: concrete ?? module.teacherSupport,
  };
}

function projectModule(module: SourceModule, index: number): CourseModule {
  const steps = Object.values(module.detailedProcess);
  const lessonBlocks = steps.map(blocksFor);
  const pair = pairFrom(module, lessonBlocks);
  const quiz = QUIZZES[module.id];
  if (!quiz) throw new Error(`Missing knowledge check for ${module.id}`);
  return {
    id: module.id,
    icon: ICONS[index] ?? "book",
    title: module.title,
    short: module.title.replace(/ Problems$/, ""),
    purpose: module.purpose,
    painPoint: module.teacherPainPoint,
    support: module.teacherSupport,
    description: module.purpose,
    lessons: steps.map((step) => asText(step.action)),
    lessonBlocks,
    tip: module.teacherSupport,
    before: pair.before,
    after: pair.after,
    practice: lessonBlocks.map((blocks) => blocks.map((block) => `${block.label}: ${block.text}`).join(" ")),
    quiz,
  };
}

const projected = sourceCourse.course.modules.map(projectModule);

export const course: Course = {
  id: sourceCourse.course.id,
  title: sourceCourse.course.title,
  purpose: sourceCourse.course.purpose,
  overallGoal: sourceCourse.course.overallGoal,
  outcome: sourceCourse.course.courseOutcome,
  hubName: "Classwise",
  hubTagline: "Teacher Learning Hub",
  courseLabel: "AI for Educators",
  durationLabel: "~2 hours total",
  heroEyebrow: "Practical AI for educators",
  heroSummary: sourceCourse.course.purpose,
  onboardingTitle: "Get Comfortable with AI Interfaces",
  onboardingSummary: "Get hands-on with chat and lesson-planning tools in a safe simulation.",
  onboardingLead: "Practice with four simulated tools before opening a real one. No account needed, and nothing you type is sent to an AI service.",
  matches: [
    {
      problem: "A request is short or vague and the draft is generic",
      solution: "Use Role + Task + Context + Constraints + Format",
    },
    {
      problem: "A draft may be inaccurate or the wrong reading level",
      solution: "Apply the 5-point review checklist",
    },
    {
      problem: "A prompt includes a student's name or grades",
      solution: "Use a general description and leave personal information out",
    },
  ],
  modules: projected,
};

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

export const lessonCounts = course.modules.map((module) => module.lessons.length);

export function moduleIndexById(id: string): number {
  return course.modules.findIndex((module) => module.id === id);
}
