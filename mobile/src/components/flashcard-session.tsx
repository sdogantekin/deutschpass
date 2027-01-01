import { useEffect, useRef, useState, type RefObject } from "react";
import { StyleSheet, View } from "react-native";
import { celebrateDoneDay, rateCard } from "../../../src/b1/actions";
import { RATINGS, type Card, type Rating } from "../../../src/b1/card";
import { flipCard, isRepeat, nextCard, type CardSession } from "../../../src/b1/card-session";
import { ALL_CARDS } from "../../../src/b1/decks";
import { sessionProgress } from "../../../src/b1/session-view";
import { useT } from "../../../src/i18n";
import type { Progress } from "../../../src/progress";
import { firstTap } from "../first-tap";
import { vibrate } from "../haptics";
import { isMotionReduced } from "../reduced-motion";
import { isScreenReaderOn } from "../screen-reader";
import { useScroll, useShowSolution, type useChangeAndFocus } from "../scroll";
import { useSilenceAfter } from "../speech";
import { useTheme } from "../theme";
import { Button } from "./button";
import { MovingCard, type Leaving } from "./moving-card";
import { Screen } from "./screen";
import { SessionProgress } from "./session-progress";
import { SideBySide } from "./side-by-side";
import { WholeWords } from "./text";

const KINDS = { again: "no", good: "yes" } as const;

/** The running session, up to the last rating. */
export function FlashcardSession({
  session,
  card,
  cards,
  deckTitle,
  progress,
  today,
  heading,
  changeAndFocus,
}: {
  session: CardSession;
  card: Card; // the one at session.position
  cards: Card[]; // of the deck, or all cards
  deckTitle: ((card: Card) => string | undefined) | undefined; // only in a mixed session
  progress: Progress;
  today: string;
  heading: RefObject<View | null>;
  changeAndFocus: ReturnType<typeof useChangeAndFocus>;
}) {
  const t = useT();
  const { ink } = useTheme();
  const { getTop } = useScroll();
  const view = useRef<View>(null);
  const back = useRef<View>(null);
  const { flipped, position, cardIds } = session;
  const repeat = isRepeat(session);
  const { finished, total } = sessionProgress(session);
  // A screen reader needs the new content at once, in its place.
  const isStill = isMotionReduced() || isScreenReaderOn();
  const [leaving, setLeaving] = useState<Leaving[]>([]); // they still fly, but have counted
  const ratedPosition = useRef(-1); // the last one that counted
  const last = useRef<Leaving>(null); // the end waits until this card is away

  useShowSolution(flipped, position, view, back);
  useSilenceAfter(position);
  useEffect(
    () => () => {
      if (last.current) nextCard(last.current.rating);
      last.current = null;
    },
    [],
  );

  function handleFlip() {
    void vibrate("light");
    changeAndFocus(flipCard, back, "stay");
  }

  function showNext(rating: Rating) {
    last.current = null;
    changeAndFocus(() => nextCard(rating), heading, "top");
  }

  /** From a button or a drag. Each card counts once, also with both at the same time. */
  function handleRate(rating: Rating) {
    if (position <= ratedPosition.current) return;
    ratedPosition.current = position;
    void vibrate("light");
    if (!session.practice) {
      const after = rateCard(card.id, repeat ? "again" : rating);
      celebrateDoneDay(ALL_CARDS, progress, after, today);
    }
    if (isStill) return showNext(rating);

    const isLast = rating === "good" && position === cardIds.length - 1;
    const now = { position, rating, top: isLast ? 0 : -getTop() };
    // React draws this together with the next card, so the one that leaves is never gone.
    setLeaving((others) => [...others, now]);
    if (isLast) last.current = now;
    else showNext(rating);
  }

  function handleGone(gone: number) {
    if (last.current?.position === gone) showNext(last.current.rating);
    else setLeaving((others) => others.filter((other) => other.position !== gone));
  }

  const positions = leaving.map((other) => other.position).filter((other) => other < position);
  positions.push(position);
  if (position + 1 < cardIds.length) positions.push(position + 1);

  return (
    <Screen
      fills
      bar={
        <View style={styles.bar}>
          {/* Its place is always there, so that the card keeps its size when it turns. */}
          <View aria-hidden={!flipped} style={!flipped && styles.hidden}>
            <WholeWords inset={32} style={[styles.question, { color: ink }]}>
              {t("pages.deck.question")}
            </WholeWords>
          </View>
          {flipped ? (
            <SideBySide>
              {RATINGS.map((rating) => (
                <Button
                  key={rating}
                  kind={KINDS[rating]}
                  onPress={() => firstTap(() => handleRate(rating))}
                >
                  {t(`pages.deck.ratings.${rating}`)}
                </Button>
              ))}
            </SideBySide>
          ) : (
            <Button kind="main" onPress={() => firstTap(handleFlip)}>
              {t("pages.deck.flip")}
            </Button>
          )}
        </View>
      }
    >
      <SessionProgress
        name={[
          t("pages.deck.finished", { number: finished, total }),
          repeat && t("pages.deck.repeat"),
        ]
          .filter(Boolean)
          .join(" ")}
        value={finished}
        max={total}
        text={`${finished} / ${total}`}
      />
      <View style={styles.cards}>
        {positions.map((shown) => {
          const shownCard = cards.find(({ id }) => id === cardIds[shown]);
          return (
            shownCard && (
              <MovingCard
                key={shown} // the same one from below the others until it is away
                card={shownCard}
                deckTitle={deckTitle?.(shownCard)}
                isRepeat={isRepeat({ ...session, position: shown })}
                position={shown}
                place={shown === position ? "top" : shown < position ? "away" : "below"}
                leaving={leaving.find((other) => other.position === shown)}
                flipped={shown < position || (shown === position && flipped)}
                isBlank={shown > position && !flipped}
                isStill={isStill}
                onFlip={handleFlip}
                onRate={handleRate}
                onGone={() => handleGone(shown)}
                cardRef={shown === position ? view : undefined}
                headingRef={shown === position ? heading : undefined}
                backRef={shown === position ? back : undefined}
              />
            )
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  bar: { gap: 8 },
  cards: { flexGrow: 1, zIndex: 0 }, // the cards are in order only among each other
  hidden: { opacity: 0 },
  question: { fontSize: 16, lineHeight: 24, fontWeight: "700" },
});
