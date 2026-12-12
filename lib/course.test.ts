import { describe, expect, it } from "vitest";
import { course, ethicsCourse, lessonKey, sourceCourse } from "@/lib/course";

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
    expect(course.modules[0].video).toEqual({
      src: "/videos/prompting-technique-problems.mp4",
      title: "From Weak Prompt to Classroom-Ready Result in 60 Seconds",
    });
    expect(course.modules[2].video).toBeUndefined();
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

  it("keeps the ethics guide as a second course of classroom situations", () => {
    expect(ethicsCourse.id).toBe("ai-ethics-in-education-for-teachers");
    expect(ethicsCourse.title).toBe("AI Ethics in Education: A Simple Guide for Teachers");
    expect(ethicsCourse.subtitle).toBe("Practical guidance for non-technical teachers");
    expect(ethicsCourse.durationLabel).toBe("18 situations");
    expect(ethicsCourse.includeOnboarding).toBe(false);
    expect(ethicsCourse.modules).toHaveLength(7);
    expect(ethicsCourse.modules.map((module) => module.quiz.length)).toEqual([2, 3, 2, 3, 2, 3, 3]);
    const privacy = ethicsCourse.modules[1];
    expect(privacy.lessons).toEqual(["Situation 1", "Situation 2", "Situation 3"]);
    expect(privacy.workedExample).toBe(false);
    expect(privacy.quiz[0]).toMatchObject({
      question: "What should you do instead?",
      correct: "Remove all names and use general descriptions only",
    });
    expect(privacy.quiz[0].distractors).toHaveLength(3);
    expect(privacy.quiz[0].scenario).toMatch(/student names/);
    expect(privacy.quiz[1].scenario).toMatch(/Sofia who has dyslexia/);
    expect(privacy.quiz[1].correct).toMatch(/student’s name and personal learning information/);
    expect(privacy.quiz[1].distractors).not.toContain(privacy.quiz[1].correct);
    expect(ethicsCourse.modules[0].video).toBeUndefined();
    expect(course.id).not.toBe(ethicsCourse.id);
    expect(course.modules[2].quiz).toHaveLength(3);
    expect(course.modules[2].workedExample).toBe(true);
  });
});
