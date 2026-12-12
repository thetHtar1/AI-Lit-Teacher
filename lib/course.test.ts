import { describe, expect, it } from "vitest";
import { course, lessonKey } from "@/lib/course";

describe("course content", () => {
  it("loads the seven modules from the design", () => {
    expect(course.schemaVersion).toBe(1);
    expect(course.title).toBe("Solving Common Teacher Challenges with AI");
    expect(course.modules).toHaveLength(7);
    expect(course.matches).toHaveLength(3);
    for (const module of course.modules) {
      expect(module.lessons).toHaveLength(2);
      expect(module.practice).toHaveLength(2);
      expect(module.quiz).toHaveLength(3);
      for (const question of module.quiz) {
        expect(question.distractors).toHaveLength(2);
        expect(question.distractors).not.toContain(question.correct);
        expect(question.why.length).toBeGreaterThan(10);
      }
    }
    expect(course.modules.map((module) => module.short)).toEqual([
      "Prompting techniques",
      "Usability & interface",
      "Output quality & reliability",
      "Workflow & time",
      "Accessibility & equity",
      "Technology & privacy",
      "Confidence & habits",
    ]);
    expect(lessonKey(2, 1)).toBe("2-1");
  });
});
