import { exampleResponse } from "@/lib/prompts";

export const LAB_TITLE = "Get Comfortable with AI Interfaces";

export const TOOL_NAMES = ["Grok", "ChatGPT", "Claude", "Mexty-style agent"] as const;

export type LessonPlan = [string, string, string, string];

export function lessonPlanFromIdea(idea: string): LessonPlan {
  const text = idea.trim();
  const parts = exampleResponse(text, 0);
  const title = /fraction/i.test(text)
    ? "Exploring equivalent fractions"
    : /water cycle|rain|evaporation/i.test(text)
      ? "Exploring the water cycle"
      : text.split(/[.!?]/)[0].slice(0, 90);
  return [
    title,
    `Students will use an example to explain the main idea in this lesson plan: ${text}`,
    parts[1],
    parts[2].replace(/^Exit ticket: /, ""),
  ];
}

export type Refinement =
  | { ok: true; plan: LessonPlan; notice: string }
  | { ok: false; notice: string };

export function refineLessonPlan(plan: LessonPlan, request: string): Refinement {
  const text = request.trim();
  if (/exit ticket|quiz|question/i.test(text)) {
    return {
      ok: true,
      plan: [plan[0], plan[1], plan[2], "Use a sketch or one sentence to explain your answer. Include one example from the lesson."],
      notice: "Exit-ticket block updated. Students can now answer with a sketch or one sentence.",
    };
  }
  if (/short|minute|time/i.test(text)) {
    return {
      ok: true,
      plan: [plan[0], plan[1], `Five-minute version: ${plan[2].replace(/^Five-minute version: /, "")} Ask for one example instead of two.`, plan[3]],
      notice: "Activity block updated with a five-minute version.",
    };
  }
  if (/vocab|scaffold|support|access/i.test(text)) {
    return {
      ok: true,
      plan: [plan[0], plan[1], `${plan[2]} Offer this sentence starter: “My example shows ___ because ___.”`, plan[3]],
      notice: "Added a sentence starter to the activity block.",
    };
  }
  return {
    ok: false,
    notice: "This simulator can shorten an activity, add a scaffold, or revise the exit ticket. Try one of those changes.",
  };
}

export function badgeEarned(historyCount: number, hotspotsFound: number, hotspotCount: number): boolean {
  return historyCount > 0 && hotspotsFound === hotspotCount;
}

export function agentBadgeEarned(generated: boolean, edited: boolean, refined: boolean): boolean {
  return generated && edited && refined;
}
