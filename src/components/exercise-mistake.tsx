import type { Exercise } from "../b1/tip";
import { wordsOf, wrongIndex } from "../b1/tip-answer";
import { useT } from "../i18n";
import { Sign } from "./sign";

const WORD =
  "relative grid min-h-12 min-w-12 place-items-center rounded-xl border-2 bg-card px-2.5 text-lg";

/** A sentence with one wrong word. The first tap on a word is the answer. */
export function ExerciseMistake({
  exercise,
  answer,
  onAnswer,
}: {
  exercise: Extract<Exercise, { kind: "mistake" }>;
  answer: string | undefined; // the index of the word
  onAnswer: (answer: string) => void;
}) {
  const t = useT();
  const searched = wrongIndex(exercise);

  return (
    <ul className="mt-4 flex flex-wrap gap-2">
      {wordsOf(exercise).map((word, index) => {
        if (answer === undefined) {
          return (
            <li key={index}>
              <button
                type="button"
                lang="de"
                onClick={() => onAnswer(String(index))}
                className={`${WORD} cursor-pointer border-muted hover:border-ink hover:ring-2 hover:ring-ink`}
              >
                {word}
              </button>
            </li>
          );
        }
        // The sign is only on the user's word: a check mark if it was the wrong one.
        const isSearched = index === searched;
        const isChosen = index === Number(answer);
        const color = !isChosen
          ? "border-ink"
          : isSearched
            ? "border-correct"
            : "border-wrong";
        return (
          <li
            key={index}
            className={`${WORD} ${isSearched || isChosen ? color : "border-line text-muted"}`}
          >
            <span lang="de" className={isSearched ? "line-through decoration-2" : ""}>
              {word}
            </span>
            {(isSearched || isChosen) && (
              <span className="sr-only">
                {" "}
                {t(isSearched ? "pages.tip.exercise.wrongWord" : "pages.tip.exercise.yourChoice")}
              </span>
            )}
            {/* On the corner, so that the word does not get wider. */}
            {isChosen && (
              <span
                className={`absolute -top-2.5 -right-2 rounded-full border-2 bg-page p-0.5 ${isSearched ? "border-correct text-correct" : "border-wrong text-wrong"}`}
              >
                <Sign isRight={isSearched} />
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
