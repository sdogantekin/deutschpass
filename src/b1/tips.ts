// The only module that imports from content/b1/tips. Only the page of a tip may
// import it, so that no other page loads the rules and exercises (D56).

import type { Tip } from "./tip";

const files = import.meta.glob<Tip>("../../content/b1/tips/*.json", {
  eager: true,
  import: "default",
});

export const TIPS: Tip[] = Object.values(files);

export function findTip(slug: string | undefined): Tip | undefined {
  return TIPS.find((tip) => tip.slug === slug);
}
