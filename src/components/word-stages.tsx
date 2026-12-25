import { useT } from "../i18n";

const PARTS = {
  known: "bg-correct forced-colors:bg-[Highlight]",
  // Stripes, so that color is not the only difference.
  learning:
    "bg-[repeating-linear-gradient(135deg,var(--correct)_0_3px,var(--card)_3px_6px)] forced-colors:bg-[GrayText]",
};
const ORDER = ["known", "learning"] as const;

/** Learned words, words in progress, and the rest, in one bar. */
export function WordStages({
  known,
  learning,
  total,
}: {
  known: number;
  learning: number;
  total: number;
}) {
  const t = useT();
  const numbers = { known, learning };

  return (
    <>
      <div
        aria-hidden="true"
        className="mt-2 flex h-4 overflow-hidden rounded-full border-2 border-muted bg-card"
      >
        {ORDER.map((stage) => (
          <div
            key={stage}
            className={PARTS[stage]}
            style={{ width: `${(numbers[stage] / total) * 100}%` }}
          />
        ))}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
        {ORDER.map((stage) => (
          <li key={stage} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`size-4 shrink-0 rounded-sm border border-correct ${PARTS[stage]}`}
            />
            {t(`pages.progress.${stage}`, { number: numbers[stage] })}
          </li>
        ))}
      </ul>
    </>
  );
}
