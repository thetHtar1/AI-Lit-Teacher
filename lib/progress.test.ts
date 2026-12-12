import { describe, expect, it } from "vitest";
import { course, ethicsCourse } from "@/lib/course";
import {
  courseSnapshot,
  earnBadge,
  emptyProgress,
  isModuleComplete,
  loadHub,
  loadProgress,
  markLessonComplete,
  moduleChecklist,
  previewProgress,
  recordQuizScore,
  sanitizeProgress,
} from "@/lib/progress";

const lessonCounts = course.modules.map((module) => module.lessons.length);

describe("course progress", () => {
  it("opens on the design's mid-course snapshot", () => {
    const snapshot = courseSnapshot(previewProgress, lessonCounts);
    expect(snapshot).toMatchObject({
      completedModules: 2,
      total: 8,
      totalDone: 2,
      percent: 25,
      onboardingDone: false,
      finishedCourse: false,
      currentModule: 2,
      currentLesson: 0,
      resumeQuiz: false,
    });
    expect(course.modules[snapshot.currentModule].lessons[snapshot.currentLesson]).toBe(
      "Apply a 5-point review checklist to every output",
    );
  });

  it("marks a module complete only after every lesson and a quiz score", () => {
    expect(isModuleComplete(previewProgress, 0, lessonCounts[0])).toBe(true);
    expect(isModuleComplete(previewProgress, 2, lessonCounts[2])).toBe(false);
    const withLessons = {
      ...previewProgress,
      doneLessons: [
        ...previewProgress.doneLessons,
        ...Array.from({ length: lessonCounts[2] }, (_, lesson) => `2-${lesson}`),
      ],
    };
    expect(isModuleComplete(withLessons, 2, lessonCounts[2])).toBe(false);
    const withQuiz = recordQuizScore(withLessons, 2, 67);
    expect(isModuleComplete(withQuiz, 2, lessonCounts[2])).toBe(true);
    expect(courseSnapshot(withQuiz, lessonCounts).completedModules).toBe(3);
  });

  it("keeps the higher quiz score and records a newly finished lesson once", () => {
    const first = recordQuizScore(previewProgress, 2, 67);
    const second = recordQuizScore(first, 2, 33);
    expect(second.scores["2"]).toBe(67);
    const marked = markLessonComplete(previewProgress, 2, 0);
    expect(marked.doneLessons).toContain("2-0");
    expect(markLessonComplete(marked, 2, 0)).toBe(marked);
    expect(moduleChecklist(marked, 2, 2)).toMatchObject({ lessonsDone: 1, quizTaken: false, percent: 33 });
  });

  it("earns each onboarding badge once and finishes the course at four badges plus seven modules", () => {
    const once = earnBadge(earnBadge(previewProgress, 0), 0);
    expect(once.badges).toEqual([0]);
    const allLessons = lessonCounts.flatMap((count, moduleIndex) =>
      Array.from({ length: count }, (_, lesson) => `${moduleIndex}-${lesson}`),
    );
    const scores = Object.fromEntries(course.modules.map((_, index) => [String(index), 100]));
    const finished = courseSnapshot(
      { version: 1, doneLessons: allLessons, scores, resume: [6, 1], badges: [0, 1, 2, 3] },
      lessonCounts,
    );
    expect(finished.finishedCourse).toBe(true);
    expect(finished.percent).toBe(100);
    expect(finished.totalDone).toBe(8);
  });

  it("rejects stored progress that is not this course", () => {
    const counts = [2, 2, 2, 2, 2, 2, 2];
    expect(sanitizeProgress({ version: 2 }, counts)).toBeNull();
    expect(loadProgress("not json", counts)).toEqual(previewProgress);
    const cleaned = sanitizeProgress(
      { version: 1, doneLessons: ["0-0", "9-0", "0-4"], scores: { "1": 150, "nope": 10 }, resume: [2, 1], badges: [0, 4, 1] },
      counts,
    );
    expect(cleaned).toEqual({
      version: 1,
      doneLessons: ["0-0"],
      scores: { "1": 100 },
      resume: [2, 1],
      badges: [0, 1],
    });
  });

  it("keeps each course's progress separate and does not count onboarding for the ethics guide", () => {
    const ethicsCounts = ethicsCourse.modules.map((module) => module.lessons.length);
    const opening = courseSnapshot(emptyProgress(), ethicsCounts, { includeOnboarding: false });
    expect(opening).toMatchObject({ total: 7, totalDone: 0, percent: 0, currentModule: 0, currentLesson: 0 });
    const specs = [
      { id: course.id, lessonCounts, opening: previewProgress },
      { id: ethicsCourse.id, lessonCounts: ethicsCounts, opening: emptyProgress() },
    ];
    const fromV1 = loadHub(JSON.stringify(previewProgress), specs);
    expect(fromV1[course.id].doneLessons).toEqual(previewProgress.doneLessons);
    expect(fromV1[ethicsCourse.id]).toEqual(emptyProgress());
    const fromV2 = loadHub(JSON.stringify({
      version: 2,
      courses: {
        [ethicsCourse.id]: { version: 1, doneLessons: ["0-0"], scores: {}, resume: [0, 1], badges: [] },
      },
    }), specs);
    expect(fromV2[course.id]).toEqual(previewProgress);
    expect(fromV2[ethicsCourse.id].doneLessons).toEqual(["0-0"]);
    expect(fromV2[ethicsCourse.id].resume).toEqual([0, 1]);
  });
});
