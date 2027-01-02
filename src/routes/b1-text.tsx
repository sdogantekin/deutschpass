import { useRef, useState } from "react";
import { useLocation, useParams, type MetaArgs } from "react-router";
import type { B1Text } from "../b1/text";
import {
  answerTextQuestion,
  endTextSession,
  nextTextQuestion,
  startTextSession,
  useTextSession,
} from "../b1/text-session";
import { findText } from "../b1/texts";
import { NewScreenGuard } from "../components/new-screen-guard";
import { NotFoundMessage } from "../components/not-found-message";
import { TextQuestionView } from "../components/text-question";
import { TextResult } from "../components/text-result";
import { TextStart } from "../components/text-start";
import { languageFromPath, type Language } from "../i18n/language";
import { pause, silence, useSilenceAfter } from "../lib/audio";
import { changeAndFocus } from "../lib/change-and-focus";
import { pageMeta } from "../lib/page-meta";

export function meta({ location, params }: MetaArgs) {
  const text = findText(params.slug);
  if (!text) return pageMeta(location.pathname, "notFound");
  const language = languageFromPath(location.pathname) ?? "en";
  return pageMeta(location.pathname, "text", {
    text: text.title[language],
    description: text.situation[language],
  });
}

export default function B1TextPage() {
  const text = findText(useParams().slug);
  const language = languageFromPath(useLocation().pathname) ?? "en";

  if (!text) return <NotFoundMessage />;

  // With a key, because the next text opens in the place of this one.
  return <TextPages key={text.slug} text={text} language={language} />;
}

/** A text, its questions, and the result, all at one address. Nothing of it is saved (D82). */
function TextPages({ text, language }: { text: B1Text; language: Language }) {
  const { slug, questions } = text;
  const session = useTextSession(slug);
  const [isSlow, setSlow] = useState(false);
  const page = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null); // of the question or the result
  const feedback = useRef<HTMLParagraphElement>(null);
  useSilenceAfter(slug);
  const slow = { isSlow, onSlow: setSlow };

  function handleAnswer(answer: string, isByKey: boolean) {
    // A screen reader now reads the explanation, and would talk at the same time.
    if (isByKey) pause();
    changeAndFocus(() => answerTextQuestion(answer), feedback, "nearest");
    // The whole explanation, not only its first line.
    feedback.current?.closest("section")?.scrollIntoView({ block: "nearest" });
  }

  function handleNext() {
    // The sound may go on with the next question.
    if (session?.position === questions.length - 1) silence();
    changeAndFocus(nextTextQuestion, heading, "top");
  }

  function handleAgain() {
    silence();
    changeAndFocus(endTextSession, heading, "top");
    page.current?.querySelector("h1")?.focus({ preventScroll: true });
  }

  function content() {
    if (!session) {
      return (
        <TextStart
          text={text}
          language={language}
          slow={slow}
          onStart={() => changeAndFocus(() => startTextSession(slug), heading, "top")}
        />
      );
    }
    if (session.position === questions.length) {
      return (
        <TextResult
          text={text}
          answers={session.answers}
          language={language}
          slow={slow}
          headingRef={heading}
          onAgain={handleAgain}
        />
      );
    }
    return (
      <TextQuestionView
        text={text}
        session={session}
        language={language}
        slow={slow}
        headingRef={heading}
        feedbackRef={feedback}
        onAnswer={handleAnswer}
        onNext={handleNext}
      />
    );
  }

  return (
    <NewScreenGuard
      screen={`${session?.position} ${session?.answers.length}`}
      allowsQuickTaps // on "Back 10 seconds"
    >
      <div ref={page} className="contents">
        {content()}
      </div>
    </NewScreenGuard>
  );
}
