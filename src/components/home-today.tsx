import type { ReactNode } from "react";
import { useLocation } from "react-router";
import { track } from "../analytics";
import { cardsForToday, todayBar } from "../b1/selection";
import { tipProgress } from "../b1/tip-progress";
import { leaveTipExercises } from "../b1/tip-session";
import { isPassed, PASS_SCORE } from "../citizenship/exam";
import { countAnswered, countWrong } from "../citizenship/stats";
import { useRemainingSeconds } from "../citizenship/use-remaining-seconds";
import { CARD_IDS, questionTotal } from "../content-facts";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import type { ExamAttempt, Progress, RunningExam } from "../progress";
import { MainLink, type MainPage } from "./main-link";
import { MarkedText } from "./marked-text";
import { offerText } from "./offer-text";
import { ProgressBar } from "./progress-bar";
import { SectionBox } from "./section-box";
import { SectionRow } from "./section-row";
import { Streak } from "./streak";
import { Week } from "./week";

const FIRST_STEPS = 30; // answers

/** For returning users: the week, one thing to go on with, and the parts of both sections (D51). */
export function HomeToday({
  progress,
  today,
}: {
  progress: Progress;
  today: string;
}) {
  const t = useT();
  const questions = {
    number: countAnswered(progress),
    total: questionTotal(progress.state),
  };
  const offer = cardsForToday(CARD_IDS, progress, today);
  const words = {
    number: CARD_IDS.length - offer.unseen,
    total: CARD_IDS.length,
  };
  const lessons = tipProgress(progress.tips);
  const mistakes = countWrong(progress);
  const lastExam = progress.attempts.at(-1);

  function lastExamText({ score, questionIds }: ExamAttempt) {
    return t(isPassed(score) ? "pages.home.lastPassed" : "pages.home.lastFailed", {
      score,
      total: questionIds.length,
      goal: PASS_SCORE,
    });
  }

  return (
    <>
      {(progress.cardDay || Object.keys(progress.tips).length > 0) && (
        <div className="mb-6 sm:flex sm:items-center sm:justify-between sm:gap-8">
          <Streak />
          <div className="max-w-md flex-1">
            <Week />
          </div>
        </div>
      )}
      <NextStep
        progress={progress}
        offer={words.number > 0 ? offer : null}
        done={todayBar(CARD_IDS, progress, today).done}
        questions={questions}
        mistakes={mistakes}
        lessons={lessons}
      />
      <div className="mt-6 grid items-start gap-6 sm:grid-cols-2">
        <SectionBox section="test">
          <Rows>
            <SectionRow section="test" page="practice">
              <RowText name={t("pages.practice.heading")}>
                {t("pages.home.questions", questions)}
              </RowText>
              <ProgressBar value={questions.number} max={questions.total} />
            </SectionRow>
            {mistakes > 0 && (
              <SectionRow section="test" page="review">
                <RowText name={t("pages.home.mistakes")}>
                  {t("pages.home.mistakesCount", { count: mistakes })}
                </RowText>
              </SectionRow>
            )}
            <SectionRow section="test" page="exam">
              <RowText name={t("pages.exam.heading")}>
                {lastExam ? lastExamText(lastExam) : t("pages.home.examFacts")}
              </RowText>
            </SectionRow>
          </Rows>
        </SectionBox>
        <SectionBox section="b1">
          <Rows>
            <SectionRow section="b1">
              <RowText name={t("pages.home.flashcards")}>
                {t("pages.home.words", words)}
              </RowText>
              <ProgressBar value={words.number} max={words.total} />
            </SectionRow>
            <SectionRow section="b1" page="lessons">
              <RowText name={t("pages.tips.heading")}>
                {lessons.number} / {lessons.total}
              </RowText>
              <ProgressBar value={lessons.number} max={lessons.total} />
            </SectionRow>
          </Rows>
        </SectionBox>
      </div>
    </>
  );
}

/**
 * The first case that fits: a running exam, the cards of today, or questions. Before
 * the questions, the next lesson for users who have only done lessons, or also cards.
 */
function NextStep({
  progress: { exam, attempts },
  offer,
  done,
  questions,
  mistakes,
  lessons,
}: {
  progress: Progress;
  offer: ReturnType<typeof cardsForToday> | null; // null: no cards started
  done: number;
  questions: { number: number; total: number };
  mistakes: number;
  lessons: ReturnType<typeof tipProgress>;
}) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";

  if (exam) return <ExamStep exam={exam} />;
  const waiting = offer ? offer.due + offer.fresh : 0;
  if (offer && waiting > 0) {
    return (
      <DarkBox
        label={t(done > 0 ? "pages.home.label.place" : "pages.home.label.today")}
        name={t("pages.mixed.heading")}
        text={t(done > 0 ? "pages.home.cardsLeft" : "pages.home.cards", {
          count: waiting,
          cards: offerText(t, offer),
        })}
        to="cards"
        button={t("pages.b1.continue")}
      />
    );
  }

  const isStarted = questions.number > 0;
  function label(otherwise: string) {
    if (!offer) return otherwise;
    // Without new cards, a day can also have no cards at all.
    const isDone = done > 0 || offer.unseen > 0;
    return t(isDone ? "pages.b1.done" : "pages.b1.nothingDue");
  }

  const { number, next } = lessons;
  if (number > 0 && next && !isStarted && attempts.length === 0) {
    return (
      <DarkBox
        label={label(t("pages.tips.next"))}
        name={next.title[language]}
        text={<MarkedText>{next.description[language]}</MarkedText>}
        to={`b1/lessons/${next.slug}`}
        button={t("pages.tips.start")}
      />
    );
  }

  const left = questions.total - questions.number;
  if (left <= 0) {
    return mistakes > 0 ? (
      <DarkBox
        label={t("pages.home.allAnswered")}
        name={t("pages.home.mistakes")}
        text={t("pages.home.mistakesCount", { count: mistakes })}
        to="review"
        button={t("pages.home.review")}
      />
    ) : (
      <DarkBox
        label={t("pages.home.allAnswered")}
        name={t("pages.exam.heading")}
        text={t("pages.home.examFacts")}
        to="exam"
        button={t("start")}
      />
    );
  }

  return (
    <DarkBox
      label={label(t(isStarted ? "pages.home.label.place" : "pages.home.label.next"))}
      name={t("pages.home.practice")}
      // In the beginning, what is done says more than what is left.
      text={
        isStarted && questions.number < FIRST_STEPS
          ? t("pages.home.started", { count: questions.number })
          : t("pages.home.left", { count: left })
      }
      to="practice"
      button={t(isStarted ? "pages.b1.continue" : "start")}
    />
  );
}

/** The exam page also submits an exam whose time is over (D22). */
function ExamStep({ exam }: { exam: RunningExam }) {
  const t = useT();
  const seconds = useRemainingSeconds(exam);
  const isOver = seconds === 0;

  return (
    <DarkBox
      label={t(isOver ? "pages.home.label.result" : "pages.home.label.place")}
      name={t("pages.exam.heading")}
      text={
        isOver
          ? t("pages.home.examOver")
          : t("pages.home.examPlace", {
              number: exam.position + 1,
              total: exam.questionIds.length,
              minutes: Math.ceil((seconds ?? 0) / 60),
            })
      }
      to="exam"
      button={t(isOver ? "pages.home.examResult" : "pages.b1.continue")}
    />
  );
}

function DarkBox({
  label,
  name,
  text,
  to,
  button,
}: {
  label: string;
  name: string;
  text: ReactNode;
  to: MainPage;
  button: string;
}) {
  const isLesson = to.startsWith("b1/lessons/");
  const module = to === "cards" || isLesson ? "b1" : "citizenship_test";

  return (
    <section className="dark-box rounded-2xl p-5 wrap-break-word sm:p-6">
      <p className="text-sm font-bold text-link">{label}</p>
      <h2 className="mt-1 text-2xl font-bold text-balance">{name}</h2>
      <p className="mt-1 text-muted">{text}</p>
      <MainLink
        to={to}
        onClick={() => {
          // The lesson comes first, as from the list.
          if (isLesson) leaveTipExercises();
          track("module_selected", { module, source: "continue" });
        }}
      >
        {button}
      </MainLink>
    </section>
  );
}

function Rows({ children }: { children: ReactNode }) {
  return (
    <div className="divide-y-2 divide-line border-t-2 border-line">
      {children}
    </div>
  );
}

function RowText({ name, children }: { name: string; children: ReactNode }) {
  return (
    <span className="flex flex-wrap items-baseline justify-between gap-x-4">
      <span className="font-bold">{name}</span> <span>{children}</span>
    </span>
  );
}
