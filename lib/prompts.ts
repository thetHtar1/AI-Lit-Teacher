export function buildPrompt(fields: readonly string[], fallback: string): string {
  if (!fields.some((value) => value.trim())) return fallback;
  const grade = fields[0]?.trim() || "[grade or subject]";
  const task = fields[1]?.trim() || "[your classroom task]";
  const format = fields[2]?.trim() || "[your preferred format]";
  return `Act as a teaching assistant for ${grade}. Create ${task}. Format the result as ${format}. Flag any claims I should verify before using it.`;
}

export function rewritePrompt(text: string, agent = false): string {
  const idea = text.trim();
  if (agent) {
    return `Create a 20-minute lesson for [grade level] based on this idea: “${idea}” Include a learning objective, a five-minute warm-up, a main activity, and two exit-ticket questions with sample answers.`;
  }
  return `For [grade level or audience], help with this classroom task: “${idea}” Align the draft to [learning goal]. Use a short, numbered list and flag anything I should verify.`;
}

export function exampleResponse(prompt: string, variant: number): [string, string, string] {
  const parts: [string, string, string] = /fraction/i.test(prompt)
    ? [
        "Shade 2 of 4 equal parts. Ask students to name another fraction for the same amount.",
        "Have partners compare 2/4 and 1/2 using two paper strips.",
        "Exit ticket: Write one fraction equal to 1/2 and explain how you know.",
      ]
    : /water cycle|rain|evaporation/i.test(prompt)
      ? [
          "Show a picture of a puddle. Ask what might happen to it by the end of the day.",
          "Have partners sketch where the water goes and compare their ideas.",
          "Exit ticket: Describe what happens to water in a puddle as it evaporates.",
        ]
      : /character|reading|story/i.test(prompt)
        ? [
            "Choose a decision a character makes. What might have motivated it?",
            "Ask partners to find a line that supports their explanation.",
            "Exit ticket: Give a different possible motivation and explain why it fits.",
          ]
        : [
            "Start with a short example related to your task. Ask students what they notice.",
            "Have partners make a second example and explain how it meets the learning goal.",
            "Exit ticket: Ask students to explain one decision they made and why.",
          ];
  if (variant % 2 === 0) return parts;
  return [parts[1], `Independent practice: ${parts[0]}`, parts[2]];
}

export function matchFeedback(placements: Readonly<Record<number, number>>, count: number): string {
  if (Object.keys(placements).length < count) return "Match each problem with a solution first.";
  const correct = Array.from({ length: count }, (_, index) => placements[index] === index).every(Boolean);
  return correct
    ? "All three matches are correct. Well done!"
    : "Some pairs need another look. Try moving a solution.";
}

export function placeSolution(
  placements: Readonly<Record<number, number>>,
  slot: number,
  value: number,
  count: number,
): Record<number, number> | null {
  if (!Number.isInteger(value) || value < 0 || value >= count) return null;
  const next: Record<number, number> = {};
  for (const [key, placed] of Object.entries(placements)) {
    if (placed !== value) next[Number(key)] = placed;
  }
  next[slot] = value;
  return next;
}

const AUDIENCE = /\b(grade|year|beginner|primary|elementary|middle school|high school)\b/i;

export function checkRewrite(draft: string, agent: boolean): string {
  const audience = AUDIENCE.test(draft);
  const deliverable = agent
    ? /\b(objective|activity|exit ticket|outline|quiz|warm-up)\b/i.test(draft)
    : /\b(questions?|answer key|examples?|list|table|diagram)\b/i.test(draft);
  if (audience && deliverable) {
    return "Your rewrite names an audience and a concrete deliverable. Compare it with the starter, then decide what else your class needs.";
  }
  const missing =
    !audience && !deliverable
      ? "a grade level and a concrete deliverable"
      : !audience
        ? "the grade level or learner audience"
        : "a concrete deliverable";
  return `Try adding ${missing}.`;
}
