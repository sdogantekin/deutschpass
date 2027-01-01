// All tips with their rules and exercises. Only the page of a tip may import this
// module, so that no other page loads them (D56).

import type { Tip } from "./tip";
import { TIP_FILES } from "./tip-files";

export const TIPS: Tip[] = TIP_FILES;

export function findTip(slug: string | undefined): Tip | undefined {
  return TIPS.find((tip) => tip.slug === slug);
}
