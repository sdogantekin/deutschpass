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

  function backText(rating: Rating): string {
    if (practice) {
      return t(
        rating === "again" ? "pages.deck.practice.again" : "pages.deck.practice.good",
      );
    }
    const days = daysUntilBack(rating);
    if (days === 0) return t("pages.deck.back.session");
    if (days === 1) return t("pages.deck.back.tomorrow");
    return t("pages.deck.back.days", { number: days });
  }

  return (
    <div role="group" aria-labelledby={id}>
      <p id={id} className="font-bold low-wide:sr-only">
        {t("pages.deck.question")}
      </p>
      {/* One below the other if the longest name would not fit beside another. */}
      <div
        className={`mt-2 grid gap-2 low-wide:mt-0 @min-[15.5rem]:grid-cols-2 ${practice ? "" : "@min-[36rem]:grid-cols-4"}`}
      >
        {(practice ? PRACTICE_RATINGS : RATINGS).map((rating, index) => (
          <button
            key={rating}
            type="button"
            aria-keyshortcuts={`${index + 1}`}
            onClick={() => onRate(rating)}
            className={`min-h-13 min-w-0 rounded-xl border-2 px-1 py-1 leading-tight wrap-break-word ${COLORS[rating]}`}
          >
            <span className="block font-bold">
              {t(`pages.deck.ratings.${rating}`)}
            </span>{" "}
            <span className="block text-sm">
              {backText(rating)}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
