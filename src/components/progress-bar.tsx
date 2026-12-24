/** Hidden from screen readers: the text next to it must say the same. */
export function ProgressBar({ value, max }: { value: number; max: number }) {
  return (
    <div
      aria-hidden="true"
      className="mt-2 h-4 overflow-hidden rounded-full border-2 border-muted bg-card"
    >
      <div
        className="h-full bg-correct forced-colors:bg-[Highlight]"
        style={{ width: `${Math.min((value / max) * 100, 100)}%` }}
      />
    </div>
  );
}
