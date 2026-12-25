import { useEffect, useState } from "react";
import { endCelebration, isWaiting, type Occasion } from "../lib/celebration";

const COLORS = ["bg-gold", "bg-red", "bg-correct"];
const PIECES = 18;

/**
 * Confetti for about a second, only once (D65). It lies above the element around
 * it, which needs "relative", and takes no room. Without motion, it is a still
 * line of confetti.
 */
export function Celebration({ occasion }: { occasion: Occasion }) {
  const [isOn] = useState(() => isWaiting(occasion));
  useEffect(() => endCelebration(occasion), [occasion]);

  if (!isOn) return null;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-full h-4"
    >
      {Array.from({ length: PIECES }, (_, index) => (
        <span
          key={index}
          className={`absolute h-2.5 w-1.5 rounded-xs motion-safe:animate-[confetti_1.1s_ease-out_both] ${COLORS[index % 3]}`}
          // Fixed numbers that look random.
          style={{
            left: `${((index + 0.5) / PIECES) * 100}%`,
            top: `${(index * 7) % 5}px`,
            rotate: `${(index * 67) % 180}deg`,
            animationDelay: `${(index * 5) % 7}0ms`,
          }}
        />
      ))}
    </div>
  );
}
