import { describe, expect, it } from "vitest";
import { course } from "@/lib/course";
import { buildPrompt, checkRewrite, exampleResponse, matchFeedback, placeSolution, rewritePrompt } from "@/lib/prompts";

describe("classroom prompts", () => {
  it("keeps the module example until the teacher adds a detail", () => {
    const sample = course.modules[0];
    expect(buildPrompt(["", "  ", ""], sample.after)).toBe(sample.after);
    expect(buildPrompt(["Grade 4", "", ""], sample.after)).toContain("Grade 4");
    expect(buildPrompt(["Grade 4", "", ""], sample.after)).toContain("[your classroom task]");
  });

  it("rewrites a weak idea into a chat prompt or a lesson-agent prompt", () => {
    expect(rewritePrompt("Make a worksheet", false)).toContain("grade level or audience");
    expect(rewritePrompt("Teach fractions", true)).toContain("20-minute lesson");
    expect(rewritePrompt("Teach fractions", true)).toContain("exit-ticket questions");
  });

  it("varies an example response without dropping the exit ticket", () => {
    const draft = exampleResponse("Grade 4 fractions", 0);
    const alternate = exampleResponse("Grade 4 fractions", 1);
    expect(draft[2]).toMatch(/Exit ticket/);
    expect(alternate[2]).toBe(draft[2]);
    expect(alternate[0]).not.toBe(draft[0]);
    expect(exampleResponse("a puddle and evaporation", 0)[0]).toMatch(/puddle/);
    expect(exampleResponse("character motivation in a story", 0)[0]).toMatch(/character/);
  });

  it("checks problem-solution matches and prompt rewrites", () => {
    expect(matchFeedback({}, course.matches.length)).toMatch(/Match each problem/);
    const correct = Object.fromEntries(course.matches.map((_, index) => [index, index]));
    expect(matchFeedback(correct, course.matches.length)).toMatch(/All three matches are correct/);
    const swapped = placeSolution({ 0: 0, 1: 1 }, 2, 0, 3);
    expect(swapped).toEqual({ 1: 1, 2: 0 });
    expect(placeSolution({}, 0, 9, 3)).toBeNull();

    expect(checkRewrite("Make it nicer", false)).toMatch(/grade level and a concrete deliverable/);
    expect(checkRewrite("For grade 4", false)).toMatch(/concrete deliverable/);
    expect(checkRewrite("Include an answer key", false)).toMatch(/grade level or learner audience/);
    expect(checkRewrite("Grade 4 worksheet with an answer key", false)).toMatch(/audience and a concrete deliverable/);
    expect(checkRewrite("Grade 4 lesson with an exit ticket", true)).toMatch(/audience and a concrete deliverable/);
  });
});
