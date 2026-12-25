import { useId } from "react";
import { PRACTICE_RATINGS, RATINGS, type Rating } from "../b1/card";
import { useT } from "../i18n";

// The words say the same, so nobody needs to see the color (D51).
const COLORS: Record<Rating, string> = {
  again: "border-wrong bg-wrong/10 text-wrong",
  hard: "border-orange-edge bg-orange-edge/10 text-orange",
  good: "border-correct bg-correct/10 text-correct",
  easy: "border-blue bg-blue/10 text-blue",
};

/**
 * Each button says when the card comes back. 0 days: later in this session. In a
 * practice round there are only two, because they change no dates.
 */
export function RatingButtons({
  practice,
  daysUntilBack,
  onRate,
}: {
  practice: boolean;
  daysUntilBack: (rating: Rating) => number;
  onRate: (rating: Rating) => void;
}) {
  const t = useT();
  const id = useId();

  /** On screen, and for screen readers, which need no short form. */
  function backTexts(rating: Rating): [string, string] {
    const days = daysUntilBack(rating);
    const when = days === 0 ? "session" : days === 1 ? "tomorrow" : "days";
    return [
      t(`pages.deck.back.short.${when}`, { number: days }),
      t(`pages.deck.back.${when}`, { number: days }),
    ];
  }

  return (
    <div role="group" aria-labelledby={id}>
      <p id={id} className="font-bold low-wide:sr-only">
        {t("pages.deck.question")}
      </p>
      {/* A column is never narrower than its words. Two rows with large text. */}
      <div
        className={`mt-2 grid grid-cols-[repeat(2,minmax(min-content,1fr))] gap-1.5 low-wide:mt-0 ${practice ? "" : "@min-[16rem]:grid-cols-[repeat(4,minmax(min-content,1fr))]"}`}
      >
        {(practice ? PRACTICE_RATINGS : RATINGS).map((rating, index) => {
          const [short, full] = practice ? [] : backTexts(rating);
          return (
            <button
              key={rating}
              type="button"
              aria-keyshortcuts={`${index + 1}`}
              onClick={() => onRate(rating)}
              className={`min-h-13 rounded-xl border-2 px-1 py-1 leading-tight ${COLORS[rating]}`}
            >
              <span className="block text-sm font-bold whitespace-nowrap @min-[20rem]:text-base">
                {t(`pages.deck.ratings.${rating}`)}
              </span>{" "}
              {practice ? (
                <span className="block text-sm">
                  {t(
                    rating === "again"
                      ? "pages.deck.practice.again"
                      : "pages.deck.practice.good",
                  )}
                </span>
              ) : (
                <>
                  <span
                    aria-hidden="true"
                    className="block text-xs whitespace-nowrap @min-[20rem]:text-sm"
                  >
                    {short}
                  </span>{" "}
                  <span className="sr-only">{full}</span>
                </>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
