import { cardsForToday, todayBar } from "../b1/selection";
import { tipProgress } from "../b1/tip-progress";
import { isPassed, PASS_SCORE } from "../citizenship/exam";
import { countAnswered, countWrong } from "../citizenship/stats";
import { CARD_IDS, questionTotal } from "../content-facts";
import type { useT } from "../i18n";
import type { Language } from "../i18n/language";
import type { ExamAttempt, Progress, RunningExam } from "../progress";
import { offerText } from "./offer-text";

type T = ReturnType<typeof useT>;

/** One thing to go on with, for the dark box on the home page (D51). */
export type HomeStep = {
  label: string;
  name: string;
  text: string; // with [marks] for a lesson
  to: "exam" | "cards" | "practice" | "review" | `b1/lessons/${string}`;
  button: string;
};

const FIRST_STEPS = 30; // answers

/** How much of each part is done. */
export function homeNumbers(progress: Progress, today: string) {
  const offer = cardsForToday(CARD_IDS, progress, today);
  return {
    offer,
    questions: {
      number: countAnswered(progress),
      total: questionTotal(progress.state),
    },
    words: {
      number: CARD_IDS.length - offer.unseen,
      total: CARD_IDS.length,
    },
    lessons: tipProgress(progress.tips),
    mistakes: countWrong(progress),
  };
}

/**
 * The first case that fits: the cards of today, or questions. Before the questions, the
 * next lesson for users who have only done lessons, or also cards. A running exam comes
 * before all of them, see `examStep`.
 */
export function homeStep(
  t: T,
  language: Language,
  progress: Progress,
  today: string,
): HomeStep {
  const { offer, questions, words, lessons, mistakes } = homeNumbers(progress, today);
  const { done } = todayBar(CARD_IDS, progress, today);
  const hasCards = words.number > 0;
  const waiting = hasCards ? offer.due + offer.fresh : 0;
  if (waiting > 0) {
    return {
      label: t(done > 0 ? "pages.home.label.place" : "pages.home.label.today"),
      name: t("pages.mixed.heading"),
      text: t(done > 0 ? "pages.home.cardsLeft" : "pages.home.cards", {
        count: waiting,
        cards: offerText(t, offer),
      }),
      to: "cards",
      button: t("pages.b1.continue"),
    };
  }

  const isStarted = questions.number > 0;
  function label(otherwise: string) {
    if (!hasCards) return otherwise;
    // Without new cards, a day can also have no cards at all.
    const isDone = done > 0 || offer.unseen > 0;
    return t(isDone ? "pages.b1.done" : "pages.b1.nothingDue");
  }

  const { number, next } = lessons;
  if (number > 0 && next && !isStarted && progress.attempts.length === 0) {
    return {
      label: label(t("pages.tips.next")),
      name: next.title[language],
      text: next.description[language],
      to: `b1/lessons/${next.slug}`,
      button: t("pages.tips.start"),
    };
  }

  const left = questions.total - questions.number;
  if (left <= 0) {
    const all = t("pages.home.allAnswered");
    return mistakes > 0
      ? {
          label: all,
          name: t("pages.home.mistakes"),
          text: t("pages.home.mistakesCount", { count: mistakes }),
          to: "review",
          button: t("pages.home.review"),
        }
      : {
          label: all,
          name: t("pages.exam.heading"),
          text: t("pages.home.examFacts"),
          to: "exam",
          button: t("start"),
        };
  }

  return {
    label: label(t(isStarted ? "pages.home.label.place" : "pages.home.label.next")),
    name: t("pages.home.practice"),
    // In the beginning, what is done says more than what is left.
    text:
      isStarted && questions.number < FIRST_STEPS
        ? t("pages.home.started", { count: questions.number })
        : t("pages.home.left", { count: left }),
    to: "practice",
    button: t(isStarted ? "pages.b1.continue" : "start"),
  };
}

/** The exam page also submits an exam whose time is over (D22). */
export function examStep(t: T, exam: RunningExam, seconds: number | null): HomeStep {
  const isOver = seconds === 0;
  return {
    label: t(isOver ? "pages.home.label.result" : "pages.home.label.place"),
    name: t("pages.exam.heading"),
    text: isOver
      ? t("pages.home.examOver")
      : t("pages.home.examPlace", {
          number: exam.position + 1,
          total: exam.questionIds.length,
          minutes: Math.ceil((seconds ?? 0) / 60),
        }),
    to: "exam",
    button: t(isOver ? "pages.home.examResult" : "pages.b1.continue"),
  };
}

/** The row of the exam: the last result, or what an exam is. */
export function lastExamText(t: T, last: ExamAttempt | undefined): string {
  if (!last) return t("pages.home.examFacts");
  return t(isPassed(last.score) ? "pages.home.lastPassed" : "pages.home.lastFailed", {
    score: last.score,
    total: last.questionIds.length,
    goal: PASS_SCORE,
  });
}
