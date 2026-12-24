import {
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { useLocation } from "react-router";
import { track } from "../analytics";
import { recordPracticeAnswer } from "../citizenship/actions";
import { activeContentLanguage } from "../citizenship/content-language";
import {
  nextPractice,
  selectPractice,
  type PracticeOptions,
} from "../citizenship/practice";
import {
  answerPracticeQuestion,
  closePracticeSession,
  endPracticeSession,
  goToPracticeQuestion,
  startPracticeSession,
  usePracticeSession,
  type PracticeSession,
} from "../citizenship/practice-session";
import type { Question } from "../citizenship/question";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { changeAndFocus } from "../lib/change-and-focus";
import { isFirstClick } from "../lib/double-click";
import { takeStartRequest } from "../lib/start-request";
import type { Progress } from "../progress";
import { BookmarkToggle } from "./bookmark-toggle";
import { PracticeStart } from "./practice-start";
import { PracticeSummary } from "./practice-summary";
import { QuestionView } from "./question-view";
import { StepButtons } from "./step-buttons";

/** The start screen, the running session, or its summary. */
export function Practice({
  catalog,
  progress,
}: {
  catalog: Question[];
  progress: Progress;
}) {
  const session = usePracticeSession(progress.state);
  const heading = useRef<HTMLHeadingElement>(null); // of what is on screen
  // Here, so that a new practice starts with the options of the last one.
  const [options, setOptions] = useState<PracticeOptions>({
    scope: "mixed",
    filter: "all",
    order: "random",
  });

  // The user came to start at once. A running session goes on (D46).
  const startIfRequested = useEffectEvent(() => {
    if (!takeStartRequest("practice")) return;
    if (session && session.position < session.questionIds.length) return;
    startPracticeSession(
      nextPractice(catalog, progress, Math.random),
      progress.state,
    );
  });
  useLayoutEffect(() => startIfRequested(), []);

  function handleStart() {
    const ids = selectPractice(catalog, progress, options, Math.random);
    changeAndFocus(() => startPracticeSession(ids, progress.state), heading);
    const { filter } = options;
    if (filter === "wrong" || filter === "bookmarked") {
      track("review_session_started", { type: filter, count: ids.length });
    }
  }

  if (!session) {
    return (
      <PracticeStart
        catalog={catalog}
        progress={progress}
        options={options}
        onOptionsChange={setOptions}
        headingRef={heading}
        onStart={handleStart}
      />
    );
  }
  const question = catalog.find(
    ({ id }) => id === session.questionIds[session.position],
  );
  if (!question) {
    return (
      <PracticeSummary
        catalog={catalog}
        session={session}
        headingRef={heading}
        onRestart={() => changeAndFocus(closePracticeSession, heading)}
      />
    );
  }
  return (
    <Session
      session={session}
      question={question}
      savedLanguage={progress.contentLanguage}
      heading={heading}
    />
  );
}

function Session({
  session,
  question,
  savedLanguage,
  heading,
}: {
  session: PracticeSession;
  question: Question;
  savedLanguage: Progress["contentLanguage"];
  heading: RefObject<HTMLHeadingElement | null>;
}) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const feedback = useRef<HTMLParagraphElement>(null);
  const { position, answers } = session;
  const chosen = answers[position];
  const contentLanguage = activeContentLanguage(savedLanguage, language);
  const isLast = position === answers.length - 1;

  function handleChoose(index: number) {
    const correct = index === question.correctIndex;
    // The answer buttons disappear at once, so only the first answer counts.
    // Focus on the feedback makes screen readers read it, and they go on from
    // there to the explanation.
    changeAndFocus(
      () => {
        answerPracticeQuestion(index);
        recordPracticeAnswer(question.id, correct);
      },
      feedback,
      "nearest",
    );
    track("question_answered", {
      scope: question.scope,
      question_id: question.id,
      correct,
      translation: contentLanguage === "de" ? "hidden" : language,
    });
  }

  return (
    <>
      <QuestionView
        question={question}
        label={t("question.position", {
          number: position + 1,
          total: answers.length,
        })}
        contentLanguage={contentLanguage}
        headingRef={heading}
        {...(chosen === null ? { onChoose: handleChoose } : { chosen })}
        feedback={
          chosen !== null && (
            <p ref={feedback} tabIndex={-1} className="mt-5 scroll-mb-4">
              <strong>
                {t(
                  chosen === question.correctIndex
                    ? "question.feedback.correct"
                    : "question.feedback.wrong",
                )}
              </strong>
              {chosen !== question.correctIndex && (
                <>
                  {" "}
                  {t("question.correctAnswer")}:{" "}
                  <span lang="de">
                    {question.answers[question.correctIndex].de}
                  </span>
                </>
              )}
            </p>
          )
        }
      />
      <BookmarkToggle questionId={question.id} />
      <StepButtons
        onPrevious={
          position > 0
            ? () =>
                changeAndFocus(() => goToPracticeQuestion(position - 1), heading)
            : undefined
        }
        onNext={(event) => {
          // "Finish" is the same button as "Next". A double click on "Next"
          // must not end the session before the last question is seen.
          if (isLast && !isFirstClick(event)) return;
          changeAndFocus(() => goToPracticeQuestion(position + 1), heading);
        }}
        nextLabel={isLast ? t("pages.practice.finish") : undefined}
      />
      {!isLast && (
        <button
          type="button"
          onClick={() => changeAndFocus(endPracticeSession, heading)}
          className="mt-4 min-h-11 text-link underline underline-offset-4"
        >
          {t("pages.practice.end")}
        </button>
      )}
    </>
  );
}
