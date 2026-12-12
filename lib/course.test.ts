import { describe, expect, it } from "vitest";
import { course, lessonKey, sourceCourse } from "@/lib/course";

describe("course content", () => {
  it("loads the seven modules from the course JSON", () => {
    expect(sourceCourse.course.id).toBe("solving-common-teacher-challenges-with-ai");
    expect(course.title).toBe("Solving Common Teacher Challenges with AI");
    expect(course.purpose).toMatch(/save time, reduce stress/);
    expect(course.overallGoal).toMatch(/sustainable use of AI/);
    expect(course.modules).toHaveLength(7);
    expect(course.matches).toHaveLength(3);
    expect(course.modules.map((module) => module.id)).toEqual([
      "mod-1",
      "mod-2",
      "mod-3",
      "mod-4",
      "mod-5",
      "mod-6",
      "mod-7",
    ]);
    expect(course.modules[0].lessons).toEqual([
      "Recognize weak prompts",
      "Apply the 5-Part Prompting Formula",
      "Rewrite real teacher prompts",
      "Build personal reusable prompt templates",
      "Use the formula every time before generating content",
    ]);
    expect(course.modules[0].before).toBe("Make something about the water cycle for my class.");
    expect(course.modules[0].after).toContain("experienced 5th-grade science teacher");
    expect(course.modules[0].lessonBlocks[1][0]).toEqual({
      label: "Formula",
      text: "Role + Task + Context + Constraints + Format",
    });
    expect(course.modules[2].lessons[0]).toBe("Apply a 5-point review checklist to every output");
    expect(course.modules[5].lessons[0]).toMatch(/student names/);
    expect(course.modules[6].after).toBe("AI assists. The teacher decides.");
    for (const module of course.modules) {
      expect(module.lessons.length).toBeGreaterThanOrEqual(3);
      expect(module.practice).toHaveLength(module.lessons.length);
      expect(module.quiz).toHaveLength(3);
      for (const question of module.quiz) {
        expect(question.distractors).toHaveLength(2);
        expect(question.distractors).not.toContain(question.correct);
        expect(question.why.length).toBeGreaterThan(10);
      }
    }
    expect(lessonKey(2, 1)).toBe("2-1");
  });
});
