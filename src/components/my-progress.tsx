import type { ReactNode } from "react";
import { deckStats } from "../b1/stats";
import { tipProgress } from "../b1/tip-progress";
import { countAnswered, countWrong } from "../citizenship/stats";
import { FACTS, questionTotal } from "../content-facts";
import { useT } from "../i18n";
import type { Progress } from "../progress";
import { ButtonLink } from "./button-link";
import { ExamAverage } from "./exam-average";
import { ExamChart } from "./exam-chart";
import { MainLink } from "./main-link";
import { PracticeDays } from "./practice-days";
import { ProgressBar } from "./progress-bar";
import { ProgressBox } from "./progress-box";
import { WordStages } from "./word-stages";

const CARDS = FACTS.cardIds.map((id) => ({ id }));

/** What a user has reached in both sections (D65). Loads no questions and no decks. */
export function MyProgress({
  progress,
  today,
}: {
  progress: Progress;
  today: string;
}) {
  const hasGerman =
    Object.keys(progress.cards).length > 0 || Object.keys(progress.tips).length > 0;

  return (
    <div className="mt-5 grid items-start gap-5 sm:grid-cols-2">
      <TestBox progress={progress} />
      <div className="grid min-w-0 gap-5">
        <GermanBox progress={progress} today={today} isStarted={hasGerman} />
        <PracticeDays progress={progress} today={today} />
      </div>
    </div>
  );
}

/** For new users: both ways to start. */
export function NoProgress() {
  const t = useT();

  return (
    <>
      <p className="mt-3 text-lg">{t("pages.progress.empty")}</p>
      <div className="sm:flex sm:flex-wrap sm:gap-x-3">
        <MainLink to="test">{t("pages.home.toTest")}</MainLink>
        <MainLink to="b1" outlined>
          {t("pages.home.toB1")}
        </MainLink>
      </div>
    </>
  );
}

function TestBox({ progress }: { progress: Progress }) {
  const t = useT();
  const { attempts, state } = progress;
  const number = countAnswered(progress);
  const total = questionTotal(state);
  const wrong = countWrong(progress);
  const hasExams = attempts.length > 0;

  return (
    <ProgressBox>
      <h2 className="text-xl font-bold">{t("pages.test.heading")}</h2>
      {hasExams && (
        <>
          <h3 className="mt-2 font-bold">{t("pages.progress.exams")}</h3>
          <ExamChart attempts={attempts} />
          {/* The score of a single exam is on its bar. */}
          {attempts.length > 1 && (
            <div className="mt-3">
              <ExamAverage attempts={attempts} />
            </div>
          )}
        </>
      )}
      {!hasExams && number > 0 && (
        <>
          <p className="mt-2">{t("pages.test.answered", { number, total })}</p>
          <ProgressBar value={number} max={total} />
        </>
      )}
      <div className="flex flex-col items-start">
        {wrong > 0 && (
          <ButtonLink page="review">
            {t("pages.progress.wrong", { count: wrong })}
          </ButtonLink>
        )}
        {hasExams ? (
          <ButtonLink page="results" quiet>
            {t("pages.progress.results")}
          </ButtonLink>
        ) : number > 0 ? (
          <ButtonLink page="exam" quiet>
            {t("pages.results.toExam")}
          </ButtonLink>
        ) : (
          <MainLink to="test" outlined>
            {t("pages.home.toTest")}
          </MainLink>
        )}
      </div>
    </ProgressBox>
  );
}

function GermanBox({
  progress,
  today,
  isStarted,
}: {
  progress: Progress;
  today: string;
  isStarted: boolean;
}) {
  const t = useT();
  const { known, learning } = deckStats(CARDS, progress.cards, today);
  const lessons = tipProgress(progress.tips);

  return (
    <ProgressBox>
      <h2 className="text-xl font-bold">{t("pages.b1.heading")}</h2>
      {isStarted ? (
        <>
          <Row name={t("pages.progress.words")}>
            {known + learning} / {CARDS.length}
          </Row>
          {known + learning > 0 && (
            <WordStages known={known} learning={learning} total={CARDS.length} />
          )}
          <Row name={t("pages.tips.heading")}>
            {lessons.number} / {lessons.total}
          </Row>
          {lessons.number > 0 && (
            <ProgressBar value={lessons.number} max={lessons.total} />
          )}
        </>
      ) : (
        <MainLink to="b1" outlined>
          {t("pages.home.toB1")}
        </MainLink>
      )}
    </ProgressBox>
  );
}

function Row({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4">
      <h3 className="font-bold">{name}</h3>
      <p>{children}</p>
    </div>
  );
}
