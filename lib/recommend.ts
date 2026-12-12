import type { GradeBand, Keyword, ModuleSummary, ScenarioHint } from "@/lib/types";

export interface Recommendation {
  moduleId: string;
  score: number;
  matchedTerms: string[];
}

export interface RecommendResult {
  mode: "match" | "general" | "grade" | "none";
  items: Recommendation[];
}

const GENERIC_TERMS: Keyword[] = [
  { match: "chatgpt", label: "ChatGPT" },
  { match: "chatbot", label: "a chatbot" },
  { match: "gpt", label: "GPT" },
  { match: "ai", label: "AI" },
  { match: "generative", label: "generative AI" },
];

const STOPWORDS = new Set([
  "about",
  "after",
  "again",
  "also",
  "because",
  "before",
  "being",
  "between",
  "class",
  "classroom",
  "could",
  "every",
  "from",
  "have",
  "into",
  "just",
  "like",
  "more",
  "need",
  "really",
  "should",
  "student",
  "students",
  "teacher",
  "teachers",
  "their",
  "there",
  "these",
  "they",
  "this",
  "using",
  "want",
  "what",
  "when",
  "with",
  "would",
  "write",
  "your",
]);

const GRADE_RULES: { band: GradeBand; pattern: RegExp }[] = [
  {
    band: "K-2",
    pattern:
      /\b(kindergarten|pre-?k|1st|2nd|first grade|second grade|grade\s*[12]\b|[12](?:st|nd)?\s*graders?)\b/i,
  },
  {
    band: "3-5",
    pattern:
      /\b(3rd|4th|5th|third grade|fourth grade|fifth grade|grade\s*[345]\b|[345](?:rd|th)?\s*graders?)\b/i,
  },
  {
    band: "6-8",
    pattern:
      /\b(middle school|6th|7th|8th|sixth grade|seventh grade|eighth grade|grade\s*[678]\b|[678](?:th)?\s*graders?)\b/i,
  },
  {
    band: "9-12",
    pattern:
      /\b(high school|9th|10th|11th|12th|ninth grade|tenth grade|eleventh grade|twelfth grade|grade\s*(?:9|10|11|12)\b|(?:9|1[0-2])(?:th)?\s*graders?)\b/i,
  },
];

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function termHits(problem: string, keyword: Keyword): boolean {
  const needle = keyword.match.toLowerCase().trim();
  if (!needle) return false;
  const whole = needle.length <= 2;
  const pattern = whole
    ? new RegExp(`(?:^|[^a-z0-9])${escapeRegExp(needle)}(?:[^a-z0-9]|$)`, "i")
    : new RegExp(`(?:^|[^a-z0-9])${escapeRegExp(needle)}`, "i");
  return pattern.test(problem.toLowerCase());
}

function tokenize(problem: string): string[] {
  const unique = new Set(
    problem
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, " ")
      .split(/\s+/)
      .map((token) => token.trim())
      .filter((token) => token.length >= 5 && !STOPWORDS.has(token)),
  );
  return Array.from(unique);
}

function haystackFor(module: ModuleSummary, hints: ScenarioHint[]): string {
  const related = hints.filter((hint) => hint.moduleId === module.id);
  return [
    module.title,
    module.summary,
    module.focus,
    module.topics.join(" "),
    module.objectives.join(" "),
    module.keywords.map((keyword) => `${keyword.match} ${keyword.label}`).join(" "),
    related.map((hint) => `${hint.title} ${hint.subject} ${hint.context}`).join(" "),
  ]
    .join(" ")
    .toLowerCase();
}

function gradesIn(problem: string): GradeBand[] {
  return GRADE_RULES.filter((rule) => rule.pattern.test(problem)).map((rule) => rule.band);
}

/**
 * Rank modules for a teacher's note.
 * Keyword hits outrank incidental words. Grade band is a boost, not a filter.
 * Notes that only say "AI" or "ChatGPT" return the catalog as a general start.
 */
export function recommendModules(
  problem: string,
  modules: ModuleSummary[],
  hints: ScenarioHint[],
): RecommendResult {
  const note = problem.trim();
  if (note.length < 12) return { mode: "none", items: [] };

  const haystacks = modules.map((module) => haystackFor(module, hints));
  const tokens = tokenize(note).filter((token) => {
    const count = haystacks.filter((haystack) => haystack.includes(token)).length;
    return count > 0 && count < haystacks.length;
  });
  const grades = gradesIn(note);
  const genericLabels = Array.from(
    new Set(GENERIC_TERMS.filter((term) => termHits(note, term)).map((term) => term.label)),
  );

  const scored = modules.map((module, index) => {
    const keywordLabels: string[] = [];
    let score = 0;
    for (const keyword of module.keywords) {
      if (!termHits(note, keyword)) continue;
      if (!keywordLabels.includes(keyword.label)) keywordLabels.push(keyword.label);
      score += 5;
    }
    const tokenLabels: string[] = [];
    for (const token of tokens) {
      if (!haystacks[index].includes(token)) continue;
      const already = keywordLabels.some(
        (label) => label.toLowerCase().includes(token) || token.includes(label.toLowerCase()),
      );
      const covered = module.keywords.some(
        (keyword) => keyword.match.includes(token) || token.includes(keyword.match),
      );
      if (already || covered) continue;
      tokenLabels.push(token);
      score += 2;
    }
    const gradeBoost = grades.some((band) => module.gradeBands.includes(band));
    if (gradeBoost && score > 0) score += 2;
    return {
      moduleId: module.id,
      score,
      matchedTerms: [...keywordLabels, ...tokenLabels].slice(0, 4),
      gradeOnly: score === 0 && gradeBoost,
      order: index,
    };
  });

  const real = scored.filter((item) => item.score > 0);
  if (real.length > 0) {
    real.sort((a, b) => b.score - a.score || a.order - b.order);
    return {
      mode: "match",
      items: real.slice(0, 3).map(({ moduleId, score, matchedTerms }) => ({
        moduleId,
        score,
        matchedTerms,
      })),
    };
  }

  if (genericLabels.length > 0) {
    return {
      mode: "general",
      items: modules.slice(0, 3).map((module) => ({
        moduleId: module.id,
        score: 1,
        matchedTerms: ["AI in the classroom"],
      })),
    };
  }

  const gradeMatches = scored.filter((item) => item.gradeOnly);
  if (gradeMatches.length > 0) {
    return {
      mode: "grade",
      items: gradeMatches.slice(0, 3).map((item) => ({
        moduleId: item.moduleId,
        score: 1,
        matchedTerms: ["your grade band"],
      })),
    };
  }

  return { mode: "none", items: [] };
}
