import { useEffect, useRef } from "react";
import { flushSync } from "react-dom";
import { useLocation, useParams, type MetaArgs } from "react-router";
import { track } from "../analytics";
import { completeTip } from "../b1/actions";
import type { Tip } from "../b1/tip";
import { isRight, praiseFor } from "../b1/tip-answer";
import {
  answerTipExercise,
  endOtherTipSession,
  leaveTipExercises,
  nextTipExercise,
  showTipExercises,
  startTipSession,
  useTipSession,
} from "../b1/tip-session";
import { findTip } from "../b1/tips";
import { NewScreenGuard } from "../components/new-screen-guard";
import { NotFoundMessage } from "../components/not-found-message";
import { TipExercises } from "../components/tip-exercises";
import { TipResult } from "../components/tip-result";
import { TipView } from "../components/tip-view";
import { useT } from "../i18n";
import { languageFromPath, type Language } from "../i18n/language";
import { changeAndFocus } from "../lib/change-and-focus";
import { pageMeta } from "../lib/page-meta";
import { useProgress } from "../progress";

export function meta({ location, params }: MetaArgs) {
  const tip = findTip(params.slug);
  if (!tip) return pageMeta(location.pathname, "notFound");
  const language = languageFromPath(location.pathname) ?? "en";
  return pageMeta(location.pathname, "tip", {
    tip: tip.title[language],
    description: tip.description[language],
  });
}

// Outside the component, because a language switch mounts the page again.
const openedInThisVisit = new Set<string>();

export default function B1Tip() {
  const tip = findTip(useParams().slug);
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const slug = tip?.slug;

  useEffect(() => {
    if (!slug || openedInThisVisit.has(slug)) return;
    openedInThisVisit.add(slug);
    track("tip_opened", { slug });
  }, [slug]);

  if (!tip) return <NotFoundMessage />;

  // With a key, because "Copied" belongs to one tip.
  return <TipPages key={tip.slug} tip={tip} language={language} />;
}

/** The tip, its exercises, or their result, all at one address (D56). */
function TipPages({ tip, language }: { tip: Tip; language: Language }) {
  const t = useT();
  const { slug, exercises } = tip;
  const session = useTipSession(slug);
  const done = useProgress()?.progress.tips;
  const page = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null); // of the exercise or the result
  const feedback = useRef<HTMLParagraphElement>(null);
  const isShown = !!session?.isShown;

  useEffect(() => endOtherTipSession(slug), [slug]);

  function handleNewRound() {
    changeAndFocus(() => startTipSession(slug, exercises.length), heading, "top");
    track("tip_exercises_started", { slug });
  }

  function handleBack() {
    flushSync(leaveTipExercises);
    page.current?.querySelector("h1")?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function handleAnswer(answer: string) {
    if (!session) return;
    const isLast = session.position === exercises.length - 1;
    const answers = [...session.answers, answer];
    let isNew = false;
    changeAndFocus(
      () => {
        isNew = answerTipExercise(answer);
        if (isNew && isLast) {
          completeTip(slug, praiseFor({ exercises }, answers) === "few");
        }
      },
      feedback,
      "nearest",
    );
    if (!isNew || !isLast) return;
    track("tip_completed", {
      slug,
      wrong: exercises
        .filter((exercise, index) => !isRight(exercise, answers[index]))
        .map(({ id }) => id),
    });
  }

  function content() {
    if (!session || !isShown) {
      return (
        <TipView
          tip={tip}
          language={language}
          startLabel={
            session
              ? t("pages.tip.continue", { number: session.position + 1 })
              : t("pages.tip.start", { count: exercises.length })
          }
          isDone={done ? !!done[slug] : null}
          onStart={
            session
              ? () => changeAndFocus(showTipExercises, heading, "top")
              : handleNewRound
          }
        />
      );
    }
    if (session.position === exercises.length) {
      return (
        <TipResult
          tip={tip}
          answers={session.answers}
          language={language}
          done={done ?? {}}
          headingRef={heading}
          onAgain={handleNewRound}
          onBack={handleBack}
        />
      );
    }
    return (
      <TipExercises
        tip={tip}
        session={session}
        language={language}
        headingRef={heading}
        feedbackRef={feedback}
        onAnswer={handleAnswer}
        onNext={() => changeAndFocus(nextTipExercise, heading, "top")}
        onBack={handleBack}
      />
    );
  }

  return (
    <NewScreenGuard
      screen={`${isShown} ${session?.position} ${session?.answers.length}`}
    >
      <div ref={page} className="contents">
        {content()}
      </div>
    </NewScreenGuard>
  );
}
