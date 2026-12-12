import { describe, expect, it } from "vitest";
import { course, ethicsCourse } from "@/lib/course";
import { initialQuizState, quizButtonLabel, quizChoiceIsCorrect, quizOptions, submitQuizStep, type QuizState } from "@/lib/quiz";

const questions = course.modules[0].quiz;

describe("module quiz", () => {
  it("rotates the correct answer so it is not always in the same place", () => {
    expect(quizOptions(questions[0], 0)[1]).toBe(questions[0].correct);
    expect(quizOptions(questions[1], 1)[2]).toBe(questions[1].correct);
    expect(quizOptions(questions[2], 2)[0]).toBe(questions[2].correct);
  });

  it("scores only first-try correct answers", () => {
    const options = quizOptions(questions[0], 0);
    const correctIndex = options.indexOf(questions[0].correct);
    let state: QuizState = { ...initialQuizState(), selected: correctIndex === 0 ? 1 : 0 };
    state = submitQuizStep(state, false, 3);
    expect(state.checked).toBe(true);
    expect(state.missed).toBe(true);
    expect(quizButtonLabel(state, false, 3)).toBe("Retry question");

    state = submitQuizStep(state, false, 3);
    expect(state.selected).toBeNull();
    state = { ...state, selected: correctIndex };
    state = submitQuizStep(state, true, 3);
    state = submitQuizStep(state, true, 3);
    expect(state.points).toBe(0);
    expect(state.questionIndex).toBe(1);
  });

  it("reports 100% when every question is correct on the first try", () => {
    let state: QuizState = initialQuizState();
    for (const question of questions) {
      const options = quizOptions(question, state.questionIndex);
      const selected = options.indexOf(question.correct);
      state = { ...state, selected };
      expect(quizChoiceIsCorrect(options, selected, question.correct)).toBe(true);
      state = submitQuizStep(state, true, questions.length);
      expect(state.checked).toBe(true);
      expect(quizButtonLabel(state, true, questions.length)).toBe(
        state.questionIndex === questions.length - 1 ? "See results" : "Next question",
      );
      state = submitQuizStep(state, true, questions.length);
    }
    expect(state.score).toBe(100);
    expect(state.points).toBe(3);
  });

  it("rotates four scenario choices without dropping the correct answer", () => {
    const question = ethicsCourse.modules[1].quiz[0];
    expect(question.distractors).toHaveLength(3);
    for (let index = 0; index < 3; index += 1) {
      const options = quizOptions(question, index);
      expect(options).toHaveLength(4);
      expect(new Set(options).size).toBe(4);
      expect(options[index]).toBe(question.correct);
    }
  });
});
