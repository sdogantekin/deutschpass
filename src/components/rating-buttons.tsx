import { useId } from "react";
import { RATINGS, type Rating } from "../b1/card";
import { useT } from "../i18n";

// The words say the same, so nobody needs to see the color (D51).
const COLORS: Record<Rating, string> = {
  again: "border-wrong bg-wrong/10 text-wrong",
  good: "border-correct bg-correct/10 text-correct",
};

/** No and Yes, both of the same size (D64). */
export function RatingButtons({ onRate }: { onRate: (rating: Rating) => void }) {
  const t = useT();
  const id = useId();

  return (
    <div role="group" aria-labelledby={id}>
      <p id={id} className="font-bold low-wide:sr-only">
        {t("pages.deck.question")}
      </p>
      <div className="mt-2 grid grid-cols-2 gap-2 low-wide:mt-0">
        {RATINGS.map((rating, index) => (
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
