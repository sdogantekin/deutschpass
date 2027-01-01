import { useRef, type RefObject } from "react";
import { StyleSheet, View } from "react-native";
import { celebrateDoneDay, rateCard } from "../../../src/b1/actions";
import { RATINGS, type Card, type Rating } from "../../../src/b1/card";
import { flipCard, isRepeat, nextCard, type CardSession } from "../../../src/b1/card-session";
import { ALL_CARDS } from "../../../src/b1/decks";
import { sessionProgress } from "../../../src/b1/session-view";
import { useT } from "../../../src/i18n";
import type { Progress } from "../../../src/progress";
import { firstTap } from "../first-tap";
import { useShowSolution, type useChangeAndFocus } from "../scroll";
import { useTheme } from "../theme";
import { Button } from "./button";
import { FlashcardView } from "./flashcard-view";
import { Screen } from "./screen";
import { SessionProgress } from "./session-progress";
import { SideBySide } from "./side-by-side";
import { WholeWords } from "./text";

const KINDS = { again: "no", good: "yes" } as const;

/** The running session, up to the last rating. */
export function FlashcardSession({
  session,
  card,
  deckTitle,
  progress,
  today,
  heading,
  changeAndFocus,
}: {
  session: CardSession;
  card: Card; // the one at session.position
  deckTitle: string | undefined; // only in a mixed session
  progress: Progress;
  today: string;
  heading: RefObject<View | null>;
  changeAndFocus: ReturnType<typeof useChangeAndFocus>;
}) {
  const t = useT();
  const { ink } = useTheme();
  const view = useRef<View>(null);
  const back = useRef<View>(null);
  const { flipped, position } = session;
  const repeat = isRepeat(session);
  const { finished, total } = sessionProgress(session);

  useShowSolution(flipped, position, view, back);

  const handleFlip = () => firstTap(() => changeAndFocus(flipCard, back, "stay"));

  function handleRate(rating: Rating) {
    changeAndFocus(
      () => {
        if (!session.practice) {
          const after = rateCard(card.id, repeat ? "again" : rating);
          celebrateDoneDay(ALL_CARDS, progress, after, today);
        }
        nextCard(rating);
      },
      heading,
      "top",
    );
  }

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
            <Button kind="main" onPress={handleFlip}>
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
      <FlashcardView
        key={position} // a card that still turns must not become the next one
        card={card}
        deckTitle={deckTitle}
        isRepeat={repeat}
        flipped={flipped}
        onPress={handleFlip}
        cardRef={view}
        headingRef={heading}
        backRef={back}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  bar: { gap: 8 },
  hidden: { opacity: 0 },
  question: { fontSize: 16, lineHeight: 24, fontWeight: "700" },
});
