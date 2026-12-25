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

/** All buttons have the same size (D63). A practice round has only two. */
export function RatingButtons({
  practice,
  onRate,
}: {
  practice: boolean;
  onRate: (rating: Rating) => void;
}) {
  const t = useT();
  const id = useId();

  return (
    <div role="group" aria-labelledby={id}>
      <p id={id} className="font-bold low-wide:sr-only">
        {t("pages.deck.question")}
      </p>
      {/* Two rows with large text. */}
      <div
        className={`mt-2 grid auto-rows-fr grid-cols-2 gap-1.5 low-wide:mt-0 ${practice ? "" : "@min-[15rem]:grid-cols-4"}`}
      >
        {(practice ? PRACTICE_RATINGS : RATINGS).map((rating, index) => (
          <button
            key={rating}
            type="button"
            aria-keyshortcuts={`${index + 1}`}
            onClick={() => onRate(rating)}
            className={`min-h-13 rounded-xl border-2 px-1 py-1 font-bold ${COLORS[rating]}`}
          >
            {t(`pages.deck.ratings.${rating}`)}
          </button>
        ))}
      </div>
    </div>
  );
}
