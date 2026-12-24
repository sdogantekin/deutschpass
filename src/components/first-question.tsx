import { useRef } from "react";
import { useLocation } from "react-router";
import { track } from "../analytics";
import { recordPracticeAnswer } from "../citizenship/actions";
import { activeContentLanguage } from "../citizenship/content-language";
import { FACTS } from "../content-facts";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { changeAndFocus } from "../lib/change-and-focus";
import { useProgress } from "../progress";
import { AnswerFeedback } from "./answer-feedback";
import { MainLink } from "./main-link";
import { QuestionView } from "./question-view";

const QUESTION = FACTS.firstQuestion;

/** One real question for new users. It counts like an answer in practice (D47). */
export function FirstQuestion({
  chosen,
  onChoose,
}: {
  chosen: number | null;
  onChoose: (index: number) => void;
}) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const progress = useProgress()?.progress;
  const feedback = useRef<HTMLParagraphElement>(null);
  const next = useRef<HTMLAnchorElement>(null);
  const contentLanguage = activeContentLanguage(
    progress?.contentLanguage ?? null,
    language,
  );

  function handleChoose(index: number) {
    const correct = index === QUESTION.correctIndex;
    changeAndFocus(
      () => {
        onChoose(index);
        recordPracticeAnswer(QUESTION.id, correct);
      },
      feedback,
      "nearest",
    );
    // The explanation and the way to go on too, if there is room for all.
    next.current?.scrollIntoView({ block: "nearest" });
    feedback.current?.scrollIntoView({ block: "nearest" });
    track("question_answered", {
      scope: QUESTION.scope,
      question_id: QUESTION.id,
      correct,
      source: "home",
      translation: contentLanguage === "de" ? "hidden" : language,
    });
  }

  return (
    <section className="mt-6 rounded-2xl border-2 border-line bg-card p-5">
      <h2 className="mb-4 text-xl font-bold text-link">
        {t("pages.home.question")}
      </h2>
      <QuestionView
        question={QUESTION}
        headingLevel={3}
        contentLanguage={contentLanguage}
        {...(chosen === null ? { onChoose: handleChoose } : { chosen })}
        feedback={
          chosen !== null && (
            <AnswerFeedback
              question={QUESTION}
              chosen={chosen}
              feedbackRef={feedback}
            />
          )
        }
      />
      {chosen !== null && (
        <MainLink
          to="practice"
          linkRef={next}
          onClick={() =>
            track("module_selected", {
              module: "citizenship_test",
              source: "first_question",
            })
          }
        >
          {t("pages.home.next")}
        </MainLink>
      )}
    </section>
  );
}
