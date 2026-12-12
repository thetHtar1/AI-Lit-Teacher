import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { LearningHub } from "@/components/learning-hub";
import { course, ethicsCourse } from "@/lib/course";
import { previewProgress, STORAGE_KEY } from "@/lib/progress";

const output = course.modules[2];

function quoted(value: string) {
  return new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
}

describe("learning hub", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    window.localStorage.clear();
    window.scrollTo = () => {};
  });

  it("opens the course on the design's continue point and walks a lesson into the quiz", async () => {
    const user = userEvent.setup();
    render(<LearningHub initialProgress={previewProgress} persist={false} />);

    expect(screen.getByRole("heading", { level: 1, name: /Solving Common Teacher Challenges with AI/ })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: output.lessons[0] })).toBeTruthy();
    expect(screen.getByRole("progressbar", { name: "Course progress" }).getAttribute("aria-valuenow")).toBe("25");
    expect(screen.getAllByText("Completed").length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText("Not started").length).toBeGreaterThanOrEqual(1);

    await user.click(screen.getByRole("button", { name: /Resume lesson/ }));
    expect(screen.getByText(output.lessonBlocks[0][0].text)).toBeTruthy();
    expect(screen.getByText(output.before)).toBeTruthy();

    for (let index = 0; index < output.lessons.length; index += 1) {
      expect(screen.getByRole("heading", { level: 1, name: output.lessons[index] })).toBeTruthy();
      await user.click(screen.getByRole("button", { name: /Mark lesson complete/ }));
    }
    expect(screen.getByText(`${output.lessons.length} of ${output.lessons.length} lessons complete · Quiz not taken`)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /Module quiz/ }));
    for (const question of output.quiz) {
      await user.click(screen.getByRole("button", { name: quoted(question.correct) }));
      await user.click(screen.getByRole("button", { name: /Check answer/ }));
      expect(screen.getByText(question.why)).toBeTruthy();
      const advance = screen.queryByRole("button", { name: /Next question/ }) ?? screen.getByRole("button", { name: /See results/ });
      await user.click(advance);
    }

    expect(screen.getByRole("heading", { name: "Quiz complete" })).toBeTruthy();
    expect(screen.getByText("100%")).toBeTruthy();
    expect(screen.getByText(/3 of 3 correctly on the first try/)).toBeTruthy();
  });

  it("builds a prompt and checks a problem-solution match", async () => {
    const user = userEvent.setup();
    render(<LearningHub initialProgress={previewProgress} persist={false} />);
    await user.click(screen.getByRole("button", { name: /Resume lesson/ }));
    await user.click(screen.getByRole("button", { name: /Open practice lab/ }));

    await user.type(screen.getByLabelText("Grade level or subject"), "Grade 5 science");
    expect(screen.getByText(/Act as a teaching assistant for Grade 5 science/)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Match problem to solution" }));
    for (const match of course.matches) {
      await user.click(screen.getByRole("button", { name: quoted(match.solution) }));
      await user.click(screen.getByRole("button", { name: quoted(match.problem) }));
    }
    await user.click(screen.getByRole("button", { name: "Check matches" }));
    expect(screen.getByText("All three matches are correct. Well done!")).toBeTruthy();
  });

  it("earns a chat badge in the interface lab and lists progress", async () => {
    const user = userEvent.setup();
    render(<LearningHub initialProgress={previewProgress} persist={false} />);
    await user.click(screen.getByRole("button", { name: /Open practice lab/ }));
    expect(screen.getByRole("heading", { level: 1, name: "Get Comfortable with AI Interfaces" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Grok" })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Structured lesson agent" }));
    await user.click(screen.getByRole("button", { name: "Try this prompt" }));
    await user.click(screen.getByRole("button", { name: /Generate outline/ }));
    expect(screen.getByDisplayValue("Exploring equivalent fractions")).toBeTruthy();
    await user.type(screen.getByLabelText("Lesson title"), " today");
    await user.click(screen.getByRole("button", { name: "Add a scaffold" }));
    await user.click(screen.getByRole("button", { name: /Apply refinement/ }));
    expect(screen.getByText("Added a sentence starter to the activity block.")).toBeTruthy();
    expect(screen.getByText("Practice earned")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "My progress" }));
    expect(screen.getByRole("heading", { name: "My course progress" })).toBeTruthy();
    expect(screen.getAllByText("Prompting Technique Problems").length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText("Complete").length).toBeGreaterThanOrEqual(2);
  });

  it("plays the prompting module video", async () => {
    const user = userEvent.setup();
    const { container } = render(<LearningHub initialProgress={previewProgress} persist={false} />);
    await user.click(screen.getAllByRole("button", { name: /Prompting Technique Problems/ })[0]);
    const player = container.querySelector("video");
    expect(player?.getAttribute("src")).toBe(course.modules[0].video?.src);
    expect(screen.getByText("From Weak Prompt to Classroom-Ready Result in 60 Seconds")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Play walkthrough" })).toBeNull();
  });

  it("stores the preview progress in this browser", async () => {
    render(<LearningHub />);
    await screen.findByRole("heading", { name: /Solving Common Teacher/ });
    await waitFor(() => expect(window.localStorage.getItem(STORAGE_KEY)).toBeTruthy());
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}");
    expect(saved.version).toBe(2);
    expect(saved.courses[course.id].doneLessons).toEqual(previewProgress.doneLessons);
    expect(saved.courses[ethicsCourse.id].doneLessons).toEqual([]);
  });

  it("opens the ethics guide without changing the challenges course", async () => {
    const user = userEvent.setup();
    render(<LearningHub initialProgress={previewProgress} persist={false} />);
    await user.click(screen.getByRole("button", { name: "All courses" }));
    expect(screen.getByRole("heading", { level: 1, name: "All courses" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /AI Ethics in Education: A Simple Guide for Teachers/ }));

    expect(screen.getByRole("heading", { level: 1, name: ethicsCourse.title })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Situation 1" })).toBeTruthy();
    expect(screen.getByText("0 of 7 modules completed")).toBeTruthy();
    expect(screen.getByText("18 situations")).toBeTruthy();
    expect(screen.getAllByText("Practical guidance for non-technical teachers").length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByRole("button", { name: /Open practice lab/ })).toBeNull();

    await user.click(screen.getAllByRole("button", { name: /Protecting Student Privacy/ })[0]);
    await user.click(screen.getByRole("button", { name: /Module quiz/ }));
    const privacy = ethicsCourse.modules[1].quiz;
    expect(screen.getByText(privacy[0].scenario ?? "")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: privacy[0].correct }));
    await user.click(screen.getByRole("button", { name: /Check answer/ }));
    expect(screen.getByText(privacy[0].why)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /Next question/ }));
    expect(screen.getByText(privacy[1].scenario ?? "")).toBeTruthy();
    expect(screen.getByRole("button", { name: privacy[1].correct })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "All courses" }));
    await user.click(screen.getByRole("button", { name: /Solving Common Teacher Challenges with AI/ }));
    expect(screen.getByRole("progressbar", { name: "Course progress" }).getAttribute("aria-valuenow")).toBe("25");
    expect(screen.getByRole("heading", { level: 2, name: "Apply a 5-point review checklist to every output" })).toBeTruthy();
  });
});
