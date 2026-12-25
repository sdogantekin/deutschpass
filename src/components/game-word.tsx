import { useId, type KeyboardEvent, type Ref } from "react";
import type { Card } from "../b1/card";
import { capital, gameWord, letterOf, MAX_WRONG, stateOf } from "../b1/game";
import { useT } from "../i18n";
import type { Language } from "../i18n/language";
import { BackLink } from "./back-link";
import { ExerciseBar, MAIN_BUTTON } from "./exercise-bar";
import { Hearts } from "./hearts";
import { LetterBoxes } from "./letter-boxes";
import { LetterKeys } from "./letter-keys";
import { MarkedText } from "./marked-text";
import { PageHeading } from "./page-heading";
import { ProgressBar } from "./progress-bar";
import { Sign } from "./sign";

/** One word of the round: first with the keys, after its end with an example (D61). */
export function GameWord({
  card,
  position,
  total,
  guesses,
  language,
  headingRef,
  endRef,
  onGuess,
  onNext,
}: {
  card: Card;
  position: number;
  total: number;
  guesses: string[];
  language: Language;
  headingRef: Ref<HTMLHeadingElement>; // to move focus to a new word (D17)
  endRef: Ref<HTMLParagraphElement>;
  onGuess: (letter: string) => void;
  onNext: () => void;
}) {
  const t = useT();
  const id = useId();
  const word = gameWord(card.de)!;
  const { wrong, end } = stateOf(word, guesses);
  const left = MAX_WRONG - wrong;

  function handleKeyDown(event: KeyboardEvent) {
    if (event.ctrlKey || event.altKey || event.metaKey || event.repeat) return;
    const letter = letterOf(event.key);
    if (letter) onGuess(letter);
  }

  return (
    // Focusable, because in Safari a click does not focus a button. Then the focus
    // goes here, and the real keyboard goes on working.
    <div
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      className="first-screen card-session @container flex flex-1 flex-col wrap-break-word outline-none"
    >
      <PageHeading hidden>{t("pages.game.heading")}</PageHeading>
      <div className="flex items-center gap-3">
        <BackLink />
        <div className="-mt-2 flex-1">
          <ProgressBar value={position + (end ? 1 : 0)} max={total} isNeutral />
        </div>
        <span aria-hidden="true" className="font-bold tabular-nums">
          {position + 1} / {total}
        </span>
        <p id={`${id}position`} className="sr-only">
          {t("pages.game.position", { number: position + 1, total })}
        </p>
      </div>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4">
        {card.pos !== "other" && (
          <p
            id={`${id}pos`}
            className="rounded-full border border-muted px-2 text-sm text-muted"
          >
            {t(`pages.deck.pos.${card.pos}`)}
          </p>
        )}
        <p className="ml-auto">
          <span className="sr-only">{t("pages.game.left", { number: left })}</span>
          <Hearts left={left} />
        </p>
      </div>
      <h2
        ref={headingRef}
        tabIndex={-1}
        aria-describedby={`${id}position ${card.pos === "other" ? "" : `${id}pos`} ${id}word`}
        className="my-auto py-2 text-center text-xl/7 font-bold text-balance outline-none"
      >
        {card[language]}
      </h2>
      <LetterBoxes
        id={`${id}word`}
        word={word}
        isReflexive={word !== card.de}
        guesses={guesses}
        isOver={!!end}
      />
      {/* The end of a word gets the focus instead. */}
      <p role="status" className="sr-only">
        {!end && <LastGuess word={word} guesses={guesses} left={left} />}
      </p>
      {end ? (
        <>
          <GameWordEnd
            card={card}
            isSolved={end === "solved"}
            language={language}
            endRef={endRef}
          />
          <ExerciseBar>
            <button
              type="button"
              onClick={onNext}
              className={`${MAIN_BUTTON} cursor-pointer`}
            >
              {t(
                position === total - 1
                  ? "pages.tip.exercise.toResult"
                  : "pages.tip.exercise.next",
              )}
            </button>
          </ExerciseBar>
        </>
      ) : (
        <div className="my-auto pt-3 pb-1">
          <LetterKeys word={word} guesses={guesses} onGuess={onGuess} />
        </div>
      )}
    </div>
  );
}

function GameWordEnd({
  card,
  isSolved,
  language,
  endRef,
}: {
  card: Card;
  isSolved: boolean;
  language: Language;
  endRef: Ref<HTMLParagraphElement>;
}) {
  const t = useT();

  return (
    <section
      className={`my-4 rounded-2xl border-2 px-4 py-3 ${isSolved ? "border-correct bg-correct/10" : "border-wrong bg-wrong/10"}`}
    >
      <p ref={endRef} tabIndex={-1} className="outline-none">
        <strong
          className={`flex items-center gap-2 text-lg ${isSolved ? "text-correct" : "text-wrong"}`}
        >
          <Sign isRight={isSolved} />
          {t(isSolved ? "pages.tip.exercise.right" : "pages.game.lost")}
        </strong>{" "}
        <span lang="de" className="block text-2xl font-bold">
          {card.article ? `${card.article} ${card.de}` : card.de}
        </span>
      </p>
      <p lang="de" className="mt-2">
        <MarkedText>{card.exampleMarked}</MarkedText>
      </p>
      <p className="mt-1 text-sm text-muted">
        {language === "tr" ? card.exampleTr : card.exampleEn}
      </p>
    </section>
  );
}

/** What the last letter did, for screen readers. */
function LastGuess({
  word,
  guesses,
  left,
}: {
  word: string;
  guesses: string[];
  left: number;
}) {
  const t = useT();
  const last = guesses.at(-1);
  if (!last) return null;
  const letter = capital(last);
  const places = [...word.toLowerCase()].flatMap((other, index) =>
    other === last ? [index + 1] : [],
  );
  return places.length > 0
    ? t("pages.game.rightLetter", { letter, places: places.join(", ") })
    : t("pages.game.wrongLetter", { letter, number: left });
}
