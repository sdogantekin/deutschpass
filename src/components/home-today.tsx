import type { ReactNode } from "react";
import { track } from "../analytics";
import { cardsForToday, todayBar } from "../b1/selection";
import { isPassed, PASS_SCORE } from "../citizenship/exam";
import { countAnswered, countWrong } from "../citizenship/stats";
import { useRemainingSeconds } from "../citizenship/use-remaining-seconds";
import { FACTS, questionTotal } from "../content-facts";
import { useT } from "../i18n";
import type { ExamAttempt, Progress, RunningExam } from "../progress";
import { MainLink } from "./main-link";
import { offerText } from "./offer-text";
import { ProgressBar } from "./progress-bar";
import { SectionBox } from "./section-box";
import { ROW, SectionRow } from "./section-link";
import { Streak } from "./streak";
import { Week } from "./week";

const FIRST_STEPS = 30; // answers
const CARDS = FACTS.cardIds.map((id) => ({ id }));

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
  const offer = cardsForToday(CARDS, progress, today);
  const words = {
    number: CARDS.length - offer.unseen,
    total: CARDS.length,
  };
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
      {progress.cardDay && (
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
        done={todayBar(CARDS, progress, today).done}
        questions={questions}
        mistakes={mistakes}
      />
      <div className="mt-6 grid items-start gap-6 sm:grid-cols-2">
        <SectionBox section="test" isLink>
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
        <SectionBox section="b1" isLink>
          <Rows>
            <SectionRow section="b1">
              <RowText name={t("pages.b1.subtitle")}>
                {t("pages.home.words", words)}
              </RowText>
              <ProgressBar value={words.number} max={words.total} />
            </SectionRow>
            {/* Not a link until there are tips (M3). */}
            <p className={`${ROW} flex-wrap justify-between text-muted`}>
              {t("pages.home.tips")}{" "}
              <span className="rounded-full border border-dashed border-muted px-3 text-sm">
                {t("pages.home.soon")}
              </span>
            </p>
          </Rows>
        </SectionBox>
      </div>
    </>
  );
}

/** The first case that fits: a running exam, the cards of today, or questions. */
function NextStep({
  progress: { exam },
  offer,
  done,
  questions,
  mistakes,
}: {
  progress: Progress;
  offer: ReturnType<typeof cardsForToday> | null; // null: no cards started
  done: number;
  questions: { number: number; total: number };
  mistakes: number;
}) {
  const t = useT();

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
        button={t("pages.deck.start")}
      />
    );
  }

  const isStarted = questions.number > 0;
  function label() {
    if (offer) {
      // Without new cards, a day can also have no cards at all.
      const isDone = done > 0 || offer.unseen > 0;
      return t(isDone ? "pages.b1.done" : "pages.b1.nothingDue");
    }
    return t(isStarted ? "pages.home.label.place" : "pages.home.label.next");
  }
  return (
    <DarkBox
      label={label()}
      name={t("pages.home.practice")}
      // In the beginning, what is done says more than what is left.
      text={
        isStarted && questions.number < FIRST_STEPS
          ? t("pages.home.started", { count: questions.number })
          : t("pages.home.left", { count: left })
      }
      to="practice"
      button={t(isStarted ? "pages.b1.continue" : "pages.deck.start")}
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
  text: string;
  to: "exam" | "practice" | "review" | "cards";
  button: string;
}) {
  const module = to === "cards" ? "b1" : "citizenship_test";

  return (
    <section className="dark-box rounded-2xl p-5 wrap-break-word sm:p-6">
      <p className="text-sm font-bold text-link">{label}</p>
      <h2 className="mt-1 text-2xl font-bold text-balance">{name}</h2>
      <p className="mt-1 text-muted">{text}</p>
      <MainLink
        to={to}
        onClick={() => track("module_selected", { module, source: "continue" })}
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
