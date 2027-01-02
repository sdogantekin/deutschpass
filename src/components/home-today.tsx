import type { ReactNode } from "react";
import { useLocation } from "react-router";
import { track } from "../analytics";
import { leaveTipExercises } from "../b1/tip-session";
import { useRemainingSeconds } from "../citizenship/use-remaining-seconds";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import type { Progress, RunningExam } from "../progress";
import { examStep, homeNumbers, homeStep, lastExamText, type HomeStep } from "./home-text";
import { MainLink } from "./main-link";
import { MarkedText } from "./marked-text";
import { ProgressBar } from "./progress-bar";
import { SectionBox } from "./section-box";
import { SectionRow } from "./section-row";
import { Streak } from "./streak";
import { Week } from "./week";

/** For returning users: the week, one thing to go on with, and the parts of both sections (D51). */
export function HomeToday({
  progress,
  today,
}: {
  progress: Progress;
  today: string;
}) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const { exam, attempts } = progress;
  const { questions, words, lessons, mistakes } = homeNumbers(progress, today);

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
      {exam ? (
        <ExamStep exam={exam} />
      ) : (
        <DarkBox {...homeStep(t, language, progress, today)} />
      )}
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
                {lastExamText(t, attempts.at(-1))}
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

function ExamStep({ exam }: { exam: RunningExam }) {
  const t = useT();
  return <DarkBox {...examStep(t, exam, useRemainingSeconds(exam))} />;
}

function DarkBox({ label, name, text, to, button }: HomeStep) {
  const isLesson = to.startsWith("b1/lessons/");
  const module = to === "cards" || isLesson ? "b1" : "citizenship_test";

  return (
    <section className="dark-box rounded-2xl p-5 wrap-break-word sm:p-6">
      <p className="text-sm font-bold text-link">{label}</p>
      <h2 className="mt-1 text-2xl font-bold text-balance">{name}</h2>
      <p className="mt-1 text-muted">
        {isLesson ? <MarkedText>{text}</MarkedText> : text}
      </p>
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
