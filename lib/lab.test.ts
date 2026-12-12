import { describe, expect, it } from "vitest";
import { agentBadgeEarned, badgeEarned, lessonPlanFromIdea, refineLessonPlan } from "@/lib/lab";

describe("interface lab", () => {
  it("builds a lesson plan from a classroom idea", () => {
    const plan = lessonPlanFromIdea("Teach Grade 4 students to compare equivalent fractions using paper strips.");
    expect(plan[0]).toBe("Exploring equivalent fractions");
    expect(plan[1]).toMatch(/equivalent fractions/);
    expect(plan[3]).not.toMatch(/^Exit ticket:/);
    expect(lessonPlanFromIdea("Watch a puddle evaporate in the water cycle.")[0]).toBe("Exploring the water cycle");
  });

  it("applies only the supported refinements", () => {
    const plan = lessonPlanFromIdea("Teach Grade 4 equivalent fractions.");
    const shorter = refineLessonPlan(plan, "Shorten the activity");
    expect(shorter.ok).toBe(true);
    if (shorter.ok) expect(shorter.plan[2]).toMatch(/^Five-minute version:/);
    const scaffold = refineLessonPlan(plan, "Add a scaffold");
    expect(scaffold.ok).toBe(true);
    if (scaffold.ok) expect(scaffold.plan[2]).toMatch(/sentence starter/);
    const exit = refineLessonPlan(plan, "Revise the exit ticket");
    expect(exit.ok).toBe(true);
    if (exit.ok) expect(exit.plan[3]).toMatch(/sketch or one sentence/);
    expect(refineLessonPlan(plan, "Make it fun").ok).toBe(false);
  });

  it("earns a chat badge after a prompt and every hotspot, and an agent badge after three steps", () => {
    expect(badgeEarned(0, 4, 4)).toBe(false);
    expect(badgeEarned(1, 3, 4)).toBe(false);
    expect(badgeEarned(1, 4, 4)).toBe(true);
    expect(agentBadgeEarned(true, true, false)).toBe(false);
    expect(agentBadgeEarned(true, true, true)).toBe(true);
  });
});
