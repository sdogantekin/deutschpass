import { capital, LETTERS } from "../b1/game";
import { useT } from "../i18n";
import { Sign } from "./sign";

/**
 * The letters in alphabetical order (D61). A used one stays focusable, so that the
 * focus is not lost. "touch-manipulation": two quick taps do not zoom the page.
 */
export function LetterKeys({
  word,
  guesses,
  onGuess,
}: {
  word: string;
  guesses: string[];
  onGuess: (letter: string) => void;
}) {
  const t = useT();
  const letters = [...word.toLowerCase()];

  return (
    <div
      role="group"
      aria-label={t("pages.game.letters")}
      className="mx-auto grid w-full max-w-xl grid-cols-6 gap-1 touch-manipulation select-none [-webkit-touch-callout:none] min-[32rem]:grid-cols-10"
    >
      {LETTERS.map((letter) => {
        const isUsed = guesses.includes(letter);
        const isRight = letters.includes(letter);
        return (
          <button
            key={letter}
            type="button"
            aria-disabled={isUsed || undefined}
            onClick={() => onGuess(letter)}
            className={`relative min-h-11 rounded-lg border-2 text-lg font-bold [@media(height>=38rem)]:min-h-12 ${
              !isUsed
                ? "cursor-pointer border-muted bg-card hover:border-ink active:bg-line"
                : isRight
                  ? "border-correct bg-correct text-page motion-safe:animate-[pop_250ms_ease-out]"
                  : "border-dashed border-wrong text-wrong motion-safe:animate-[shake_250ms_ease-out]"
            }`}
          >
            <span lang="de">{capital(letter)}</span>
            {isUsed && (
              <>
                {" "}
                <span className="sr-only">
                  {t(isRight ? "pages.tip.right" : "pages.tip.wrong")}
                </span>
                <span className="absolute top-0.5 right-0.5 *:size-3">
                  <Sign isRight={isRight} />
                </span>
              </>
            )}
          </button>
        );
      })}
    </div>
  );
}
