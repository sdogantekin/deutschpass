import { MAX_WRONG } from "../b1/game";

/**
 * One full heart for each wrong letter that is still possible, the others are empty.
 * Hidden from screen readers: the text next to it must say the same.
 */
export function Hearts({ left }: { left: number }) {
  return (
    <span aria-hidden="true" className="flex gap-1">
      {Array.from({ length: MAX_WRONG }, (_, index) => (
        <svg
          key={index}
          viewBox="0 0 24 24"
          className={`size-5 stroke-2 ${
            index < left
              ? "fill-red stroke-red"
              : "fill-none stroke-muted motion-safe:animate-[pop_250ms_ease-out]"
          }`}
        >
          <path d="M12 20.5C5 15.5 2.5 12 2.5 8.5a5 5 0 0 1 9.5-2.2 5 5 0 0 1 9.5 2.2c0 3.5-2.5 7-9.5 12z" />
        </svg>
      ))}
    </span>
  );
}
