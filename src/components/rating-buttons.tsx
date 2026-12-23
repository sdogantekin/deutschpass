import { useId } from "react";
import { RATINGS, type Rating } from "../b1/card";
import { useT } from "../i18n";

/** Each button says when the card comes back. 0 days: later in this session. */
export function RatingButtons({
  daysUntilBack,
  onRate,
}: {
  daysUntilBack: (rating: Rating) => number;
  onRate: (rating: Rating) => void;
}) {
  const t = useT();
  const id = useId();

  function backText(days: number): string {
    if (days === 0) return t("pages.deck.back.session");
    if (days === 1) return t("pages.deck.back.tomorrow");
    return t("pages.deck.back.days", { number: days });
  }

  return (
    <div role="group" aria-labelledby={id}>
      <p id={id} className="font-bold">
        {t("pages.deck.question")}
      </p>
      {/* One below the other if the longest name would not fit beside another. */}
      <div className="mt-2 grid gap-2 @min-[15.5rem]:grid-cols-2 @min-[36rem]:grid-cols-4">
        {RATINGS.map((rating, index) => (
          <button
            key={rating}
            type="button"
            aria-keyshortcuts={`${index + 1}`}
            onClick={() => onRate(rating)}
            className="min-h-12 min-w-0 rounded-xl border-2 border-link px-1 py-1 leading-tight wrap-break-word text-link"
          >
            <span className="block font-bold">
              {t(`pages.deck.ratings.${rating}`)}
            </span>{" "}
            <span className="block text-sm">
              {backText(daysUntilBack(rating))}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
