/** Hidden from screen readers: the text next to it must say the same. */
export function ProgressBar({
  value,
  max,
  isNeutral = false,
}: {
  value: number;
  max: number;
  isNeutral?: boolean; // where green would mean "right"
}) {
  return (
    <div
      aria-hidden="true"
      className="mt-2 h-4 overflow-hidden rounded-full border-2 border-muted bg-card"
    >
      <div
        className={`h-full forced-colors:bg-[Highlight] ${isNeutral ? "bg-ink" : "bg-correct"}`}
        style={{ width: `${Math.min((value / max) * 100, 100)}%` }}
      />
    </div>
  );
}
