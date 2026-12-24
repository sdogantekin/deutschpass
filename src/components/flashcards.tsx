import {
  useEffectEvent,
  useLayoutEffect,
  useRef,
  type RefObject,
} from "react";
import { useLocation, useNavigate, useNavigation } from "react-router";
import { track } from "../analytics";
import { MIXED, type Card } from "../b1/card";
import { startCardSession, useCardSession } from "../b1/card-session";
import { DECKS, findDeck } from "../b1/decks";
import { cardsForToday, mixDecks } from "../b1/selection";
import { startSession } from "../b1/start-session";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { changeAndFocus } from "../lib/change-and-focus";
import { takeStartRequest } from "../lib/start-request";
import { useToday } from "../lib/use-today";
import { useProgress } from "../progress";
import { FlashcardSession } from "./flashcard-session";
import { FlashcardStart } from "./flashcard-start";
import { FlashcardSummary } from "./flashcard-summary";

/** The start screen of a deck or of the mixed session, the running session, or its report. */
export function Flashcards({
  deckId,
  cards,
  deckTitle,
  keyArea,
}: {
  deckId: string; // or MIXED
  cards: Card[];
  deckTitle?: (card: Card) => string | undefined; // only in a mixed session
  keyArea: RefObject<HTMLElement | null>;
}) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const navigate = useNavigate();
  const session = useCardSession(deckId);
  const mixedSession = useCardSession(MIXED);
  const nextPath = useNavigation().location?.pathname;
  const progress = useProgress()?.progress;
  const today = useToday();
  const heading = useRef<HTMLHeadingElement>(null); // of what is on screen

  // The user came to start at once. A running session goes on (D46).
  const startIfRequested = useEffectEvent(() => {
    if (deckId !== MIXED || !progress || !today) return;
    if (!takeStartRequest("cards")) return;
    if (session && !session.practice && session.position < session.cardIds.length)
      return;
    const { fresh } = cardsForToday(cards, progress, today);
    startSession(deckId, cards, progress, today, fresh);
  });
  useLayoutEffect(() => startIfRequested(), []);

  function handleStart(newCount: number) {
    if (!progress || !today) return;
    changeAndFocus(
      () => startSession(deckId, cards, progress, today, newCount),
      heading,
    );
  }

  function handlePractice(cardIds: string[]) {
    changeAndFocus(() => startCardSession(deckId, cardIds, true), heading);
    track("flashcard_practice_started", { deck_id: deckId });
  }

  function handleMoreCards(newCount: number) {
    if (deckId === MIXED) {
      handleStart(newCount);
      return;
    }
    if (!progress || !today) return;
    const mixed = mixDecks(DECKS, progress.cards);
    if (startSession(MIXED, mixed, progress, today, newCount)) {
      void navigate(`/${language}/b1/mixed`);
    }
  }

  // The report has started a mixed session, but its page is still loading. The
  // start screen of the deck could replace that session.
  if (!session && mixedSession && nextPath === `/${language}/b1/mixed`) {
    return null;
  }

  if (!session || !progress || !today) {
    return (
      <FlashcardStart
        deckId={deckId}
        cards={cards}
        progress={progress}
        today={today}
        headingRef={heading}
        onStart={handleStart}
      />
    );
  }
  const card = cards.find(({ id }) => id === session.cardIds[session.position]);
  if (!card) {
    return (
      <FlashcardSummary
        session={session}
        title={findDeck(deckId)?.title[language] ?? t("pages.mixed.heading")}
        cards={cards}
        progress={progress}
        today={today}
        headingRef={heading}
        onPractice={handlePractice}
        onMoreCards={handleMoreCards}
      />
    );
  }
  return (
    <FlashcardSession
      session={session}
      card={card}
      deckTitle={deckTitle?.(card)}
      saved={progress.cards[card.id]}
      today={today}
      heading={heading}
      keyArea={keyArea}
    />
  );
}
