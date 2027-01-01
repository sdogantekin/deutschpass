import { router, useNavigationContainerRef } from "expo-router";
import { StackActions } from "expo-router/react-navigation";
import { closeOldSession } from "../../src/b1/card-session";

// The ways into other parts of the app. Call them in "firstTap".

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

export function openTexts(): void {
  router.navigate("/b1/texts");
}

export function openText(slug: string): void {
  router.navigate({ pathname: "/text/[slug]", params: { slug } });
}

/** In the place of the finished one. */
export function openNextText(slug: string): void {
  router.replace({ pathname: "/text/[slug]", params: { slug } });
}

type TabPage =
  | "/"
  | "/test"
  | "/test/results"
  | "/test/review"
  | "/b1"
  | "/b1/lessons"
  | "/b1/texts";

/**
 * Opens a screen of a tab from anywhere, with only the first screen of that tab below it.
 * The screens above the tabs close, so that nobody goes back into something finished.
 */
export function useOpenInTab(): (page: TabPage) => void {
  const navigation = useNavigationContainerRef();

  return (page) => {
    const above = navigation.getRootState().routes[0].state;
    const tabs = above?.routes[0].state;
    const tabName = page.split("/")[1] || "(home)";
    const tab = tabs?.routes.find(({ name }) => name === tabName)?.state;
    // The tab first, while nobody sees it. Else it would get a second first screen, or keep
    // an old one in between.
    for (const stack of [tab, above]) {
      if (stack?.key && stack.routes.length > 1) {
        navigation.dispatch({ ...StackActions.popToTop(), target: stack.key });
      }
    }
    router.navigate(page, { withAnchor: true });
  };
}
