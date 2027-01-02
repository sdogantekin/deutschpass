import { useState } from "react";
import type { B1Text } from "../b1/text";
import { useT } from "../i18n";
import type { Language } from "../i18n/language";
import { useSoundState } from "../lib/audio";
import { ExerciseBar, MAIN_BUTTON } from "./exercise-bar";
import { GermanText } from "./german-text";
import { ListenBox } from "./listen-box";
import { PageHeading } from "./page-heading";
import { PagePath } from "./page-path";

export type Slow = { isSlow: boolean; onSlow: (isSlow: boolean) => void };

/** The situation, and the text to read or to listen to. */
export function TextStart({
  text,
  language,
  slow,
  onStart,
}: {
  text: B1Text;
  language: Language;
  slow: Slow;
  onStart: () => void;
}) {
  const t = useT();
  const [isHeard, setHeard] = useState(false);
  const isListening = text.kind === "listen";
  const hasFailed = useSoundState(`texts/${text.slug}`) === "failed";
  const isSecond = isListening && (!isHeard || hasFailed);

  return (
    <div className="@container wrap-break-word">
      <PagePath section="b1" page="texts" />
      <PageHeading>{text.title[language]}</PageHeading>
      <p className="mt-2">{text.situation[language]}</p>
      {isListening ? (
        // No text in the page, so that nobody reads it before.
        <ListenBox {...slow} slug={text.slug} isMain={isSecond} onPlay={() => setHeard(true)} />
      ) : (
        <GermanText text={text} />
      )}
      <ExerciseBar>
        <button type="button" onClick={onStart} className={isSecond ? SECOND_BUTTON : MAIN_BUTTON}>
          {t("pages.tip.start", { count: text.questions.length })}
        </button>
      </ExerciseBar>
    </div>
  );
}

const SECOND_BUTTON =
  "min-h-12 w-full cursor-pointer rounded-xl border-2 border-link px-6 py-2 font-bold text-link";
