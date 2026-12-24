import { shuffle } from "../lib/shuffle";
import type { Progress } from "../progress/progress";
import type { Question } from "./question";
import { questionsFor } from "./questions";
import { isOnWrongList } from "./results";

export type PracticeOptions = {
  order: "random" | "sequential";
  scope: "general" | "state" | "mixed";
  filter: "all" | "unseen" | "wrong" | "bookmarked";
};

/** Returns question ids. Empty if nothing matches. */
export function selectPractice(
  all: Question[],
  progress: Pick<Progress, "state" | "results" | "bookmarks">,
  options: PracticeOptions,
  random: () => number,
): string[] {
  const ids = questionsFor(all, progress.state)
    .filter(({ scope }) => options.scope === "mixed" || scope === options.scope)
    .map(({ id }) => id)
    .filter((id) => matches(id, progress, options.filter));
  return options.order === "random" ? shuffle(ids, random) : ids;
}

/** For a start without options: new questions, else the wrong ones, else all (D46). */
export function nextPractice(
  all: Question[],
  progress: Pick<Progress, "state" | "results" | "bookmarks">,
  random: () => number,
): string[] {
  const select = (filter: PracticeOptions["filter"]) =>
    selectPractice(
      all,
      progress,
      { scope: "mixed", filter, order: "random" },
      random,
    );
  const unseen = select("unseen");
  if (unseen.length > 0) return unseen;
  const wrong = select("wrong");
  return wrong.length > 0 ? wrong : select("all");
}

function matches(
  id: string,
  { results, bookmarks }: Pick<Progress, "results" | "bookmarks">,
  filter: PracticeOptions["filter"],
): boolean {
  switch (filter) {
    case "all":
      return true;
    case "unseen":
      return results[id] === undefined;
    case "wrong":
      return isOnWrongList(results[id]);
    case "bookmarked":
      return bookmarks.includes(id);
  }
}
