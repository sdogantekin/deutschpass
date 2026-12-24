import { FACTS, type TipSummary } from "../content-facts";

type Done = Record<string, string>; // by slug

/** How many tips are done, and the one to do next. */
export function tipProgress(done: Done = {}) {
  const total = FACTS.tips.length;
  const number = FACTS.tips.filter(({ slug }) => done[slug]).length;
  return { number, total, next: nextTip(done) };
}

/**
 * By `order`, the way to learn, not by the groups of the list: the first tip after
 * `current` that is not done, then the first of all.
 */
export function nextTip(
  done: Done,
  current?: Pick<TipSummary, "slug" | "order">,
): TipSummary | undefined {
  const open = FACTS.tips
    .filter(({ slug }) => !done[slug] && slug !== current?.slug)
    .sort((a, b) => a.order - b.order);
  return open.find(({ order }) => order > (current?.order ?? 0)) ?? open.at(0);
}
