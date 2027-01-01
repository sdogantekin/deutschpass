import { router } from "expo-router";
import { closeOldSession } from "../../src/b1/card-session";

// The ways into the parts of German B1. Call them in "firstTap".

/** An old report would hide the cards that are due now (D41). */
export function openDeck(deckId: string): void {
  closeOldSession();
  router.navigate({ pathname: "/cards/[deckId]", params: { deckId } });
}

export function openLesson(slug: string): void {
  router.navigate({ pathname: "/lesson/[slug]", params: { slug } });
}

/** After a round: in the place of the lesson below, so that nobody goes back into the round. */
export function openNextLesson(slug: string): void {
  router.dismissTo({ pathname: "/lesson/[slug]", params: { slug } });
}

export function openLessons(): void {
  router.navigate("/b1/lessons");
}

/** The screens above the tabs close, so that nobody goes back into something finished. */
export function closeTo(page: "/b1" | "/b1/lessons"): void {
  // Else the tab would get a second start screen below the page.
  if (router.canDismiss()) router.dismissAll();
  router.dismissTo(page, { withAnchor: true });
}
