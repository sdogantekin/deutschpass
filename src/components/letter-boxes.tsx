import { capital } from "../b1/game";
import { useT } from "../i18n";

/**
 * The word, one box for each letter. After the end, letters that were not found
 * have a dashed box. The boxes shrink, so that 12 letters fit in a row at 320px.
 */
export function LetterBoxes({
  id,
  word,
  isReflexive,
  guesses,
  isOver,
}: {
  id: string; // of the text for screen readers
  word: string; // without "sich"
  isReflexive: boolean;
  guesses: string[];
  isOver: boolean;
}) {
  const t = useT();
  const boxes = [...word.toLowerCase()].map((letter) => {
    const isFound = guesses.includes(letter);
    return { isFound, shown: isFound || isOver ? capital(letter) : "" };
  });

  return (
    <>
      <p id={id} className="sr-only">
        {isReflexive && <span lang="de">sich, </span>}
        {boxes.some(({ shown }) => shown)
          ? t("pages.game.word", {
              count: boxes.length,
              letters: boxes
                .map(({ shown }) => shown || t("pages.game.blank"))
                .join(", "),
            })
          : t("pages.game.length", { count: boxes.length })}
      </p>
      <div
        aria-hidden="true"
        className={`flex flex-wrap items-center justify-center gap-[3px] font-bold sm:gap-1.5 sm:text-xl ${boxes.length > 9 ? "" : "text-xl"}`}
      >
        {isReflexive && <span className="mr-1 text-base sm:text-xl">sich</span>}
        {boxes.map(({ isFound, shown }, index) => (
          <span
            key={index}
            className={`grid h-10 max-w-10 grow basis-[1.2rem] place-items-center rounded-md border-2 sm:h-12 sm:max-w-11 ${
              isFound
                ? "border-correct bg-correct text-page motion-safe:animate-[pop_250ms_ease-out]"
                : isOver
                  ? "border-dashed border-wrong text-wrong"
                  : "border-muted bg-card"
            }`}
          >
            {shown}
          </span>
        ))}
      </div>
    </>
  );
}
