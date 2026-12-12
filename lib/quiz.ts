import type { QuizQuestion } from "@/lib/course";

export type QuizState = {
  questionIndex: number;
  selected: number | null;
  checked: boolean;
  missed: boolean;
  points: number;
  score: number | null;
};

export function initialQuizState(): QuizState {
  return { questionIndex: 0, selected: null, checked: false, missed: false, points: 0, score: null };
}

export function quizOptions(question: QuizQuestion, index: number): string[] {
  const wrong = question.distractors;
  const right = question.correct;
  if (wrong.length === 2) {
    const [wrong1, wrong2] = wrong;
    if (index === 0) return [wrong1, right, wrong2];
    if (index === 1) return [wrong2, wrong1, right];
    return [right, wrong2, wrong1];
  }
  const choices = [...wrong];
  choices.splice(index % (choices.length + 1), 0, right);
  return choices;
}

export function quizChoiceIsCorrect(options: readonly string[], selected: number | null, correct: string): boolean {
  return selected !== null && options[selected] === correct;
}

/**
 * Advance a knowledge check.
 * A point is awarded only when the question is answered correctly on the first try.
 * A wrong answer can be retried, and that retry does not add a point.
 */
export function submitQuizStep(state: QuizState, correct: boolean, questionCount: number): QuizState {
  if (state.score !== null || state.selected === null) return state;
  if (!state.checked) {
    return { ...state, checked: true, missed: state.missed || !correct };
  }
  if (!correct) {
    return { ...state, selected: null, checked: false };
  }
  const points = state.points + Number(!state.missed);
  if (state.questionIndex === questionCount - 1) {
    return {
      ...state,
      points,
      score: Math.round((points / questionCount) * 100),
    };
  }
  return {
    questionIndex: state.questionIndex + 1,
    selected: null,
    checked: false,
    missed: false,
    points,
    score: null,
  };
}

export function quizButtonLabel(state: QuizState, correct: boolean, questionCount: number): string {
  if (!state.checked) return "Check answer";
  if (!correct) return "Retry question";
  if (state.questionIndex === questionCount - 1) return "See results";
  return "Next question";
}
