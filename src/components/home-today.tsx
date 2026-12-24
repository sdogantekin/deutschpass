import type { ReactNode } from "react";
import { track } from "../analytics";
import { cardsForToday, todayBar } from "../b1/selection";
import { countAnswered } from "../citizenship/stats";
import { useRemainingSeconds } from "../citizenship/use-remaining-seconds";
import { FACTS, questionTotal } from "../content-facts";
import { useT } from "../i18n";
import type { Progress, RunningExam } from "../progress";
import { MainLink } from "./main-link";
import { offerText, todayText } from "./offer-text";
import { SectionLink } from "./section-link";

const CARDS = FACTS.cardIds.map((id) => ({ id }));

/** For returning users: one thing to go on with, then the progress of both sections (D47). */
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

  return (
    <>
      <div className="mt-5 rounded-2xl border-2 border-line bg-card p-5 wrap-break-word">
        <NextStep
          progress={progress}
          offer={words.number > 0 ? offer : null}
          done={todayBar(CARDS, progress, today).done}
          questions={questions}
        />
      </div>
      <ul className="mt-6 divide-y-2 divide-line rounded-2xl border-2 border-line bg-card">
        <SectionLink
          page="test"
          bar={{ value: questions.number, max: questions.total }}
        >
          {t("pages.home.questions", questions)}
        </SectionLink>
        <SectionLink page="b1" bar={{ value: words.number, max: words.total }}>
          {t("pages.home.words", words)}
        </SectionLink>
      </ul>
    </>
  );
}

/** The first case that fits: a running exam, the cards of today, or questions. */
function NextStep({
  progress: { exam },
  offer,
  done,
  questions,
}: {
  progress: Progress;
  offer: ReturnType<typeof cardsForToday> | null; // null: no cards started
  done: number;
  questions: { number: number; total: number };
}) {
  const t = useT();

  if (exam) return <ExamStep exam={exam} />;
  const practiceText = t(
    questions.number > 0 ? "pages.test.continue" : "pages.test.start",
  );
  if (!offer) {
    const left = questions.total - questions.number;
    return (
      <>
        <BoxHeading>
          {left > 0
            ? t("pages.home.left", { count: left })
            : t("pages.home.allAnswered")}
        </BoxHeading>
        <ContinueLink to="practice">{practiceText}</ContinueLink>
      </>
    );
  }
  const waiting = offer.due + offer.fresh;
  if (waiting === 0) {
    return (
      <>
        <BoxHeading>{todayText(t, offer, done)}</BoxHeading>
        <ContinueLink to="practice">{practiceText}</ContinueLink>
      </>
    );
  }
  return (
    <>
      <BoxHeading>{t("pages.home.waiting", { count: waiting })}</BoxHeading>
      <p className="mt-1">{offerText(t, offer)}</p>
      <ContinueLink to="cards">{t("pages.b1.continue")}</ContinueLink>
    </>
  );
}

/** The exam page also submits an exam whose time is over (D22). */
function ExamStep({ exam }: { exam: RunningExam }) {
  const t = useT();
  const isOver = useRemainingSeconds(exam) === 0;

  return (
    <>
      <BoxHeading>
        {t(isOver ? "pages.home.examOver" : "pages.test.exam.running")}
      </BoxHeading>
      <ContinueLink to="exam">
        {t(isOver ? "pages.home.examResult" : "pages.exam.back")}
      </ContinueLink>
    </>
  );
}

function BoxHeading({ children }: { children: ReactNode }) {
  return <h2 className="text-xl font-bold">{children}</h2>;
}

function ContinueLink({
  to,
  children,
}: {
  to: "exam" | "practice" | "cards";
  children: ReactNode;
}) {
  const module = to === "cards" ? "b1" : "citizenship_test";

  return (
    <MainLink
      to={to}
      onClick={() => track("module_selected", { module, source: "continue" })}
    >
      {children}
    </MainLink>
  );
}
