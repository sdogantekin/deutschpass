const HALF_MS = 150;
const FLAT = "perspective(2000px) rotateY(0deg)";

/**
 * Turns a card to its back, for the eyes only. Call it before the change: it keeps a
 * picture of the front. Then call the result, which turns the picture away and the
 * card in. The card itself has its back at once, so nothing is mirrored or empty in a
 * browser that does not animate. Undefined without animations or with reduced motion.
 */
export function startTurn(card: HTMLElement): (() => void) | undefined {
  // jsdom and old browsers have no animations.
  if (!("animate" in card) || matchMedia("(prefers-reduced-motion: reduce)").matches)
    return;
  const { left, top, width, height } = card.getBoundingClientRect();
  const front = card.cloneNode(true) as HTMLElement;
  front.ariaHidden = "true";
  front.inert = true;
  Object.assign(front.style, {
    position: "fixed",
    margin: "0",
    left: `${left}px`,
    top: `${top}px`,
    width: `${width}px`,
    height: `${height}px`,
    pointerEvents: "none",
  });

  return () => {
    document.body.append(front);
    const away = front.animate(
      { transform: [FLAT, "perspective(2000px) rotateY(90deg)"] },
      { duration: HALF_MS, easing: "ease-in", fill: "forwards" },
    );
    away.onfinish = away.oncancel = () => front.remove();
    card.animate(
      { transform: ["perspective(2000px) rotateY(-90deg)", FLAT] },
      { duration: HALF_MS, delay: HALF_MS, easing: "ease-out", fill: "backwards" },
    );
  };
}
