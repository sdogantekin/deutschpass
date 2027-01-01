import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { MIXED } from "../../../src/b1/card";
import { useCardSession } from "../../../src/b1/card-session";
import { EXTRA_NEW_CARDS } from "../../../src/b1/daily";
import { cardsForToday, MAX_DUE, mixDecks, todayBar } from "../../../src/b1/selection";
import { startSession } from "../../../src/b1/start-session";
import { extraCards, todayText } from "../../../src/components/offer-text";
import { CARD_IDS, FACTS } from "../../../src/content-facts";
import { useT } from "../../../src/i18n";
import { firstTap } from "../first-tap";
import { useTheme } from "../theme";
import { useLearner } from "../use-learner";
import { Box, IN_BOX } from "./box";
import { BoxHeading } from "./box-heading";
import { Button } from "./button";
import { ProgressBar } from "./progress-bar";
import { WholeWords } from "./text";

/** The cards of today from all decks, with one button to practice them (D40, D49). */
export function MixedCards() {
  const t = useT();
  const { ink } = useTheme();
  const session = useCardSession(MIXED);
  const { progress, today } = useLearner();

  const offer = cardsForToday(CARD_IDS, progress, today);
  const bar = todayBar(CARD_IDS, progress, today);
  // The button ends a practice round, so that it never hides due cards (D41).
  const isRunning = !!session && !session.practice && session.position < session.cardIds.length;
  const isDone = offer.due + offer.fresh === 0;
  const extra = extraCards(offer);
  // One line says it all (D53).
  const isOnlyNew = offer.due === 0 && offer.fresh > 0 && bar.done === 0;

  function practice() {
    const cards = mixDecks(FACTS.decks, progress.cards);
    const newCount = isDone ? EXTRA_NEW_CARDS : offer.fresh;
    if (isRunning || startSession(MIXED, cards, progress, today, newCount)) {
      router.navigate("/mixed");
    }
  }

  function buttonText(): string {
    if (isRunning) return t("pages.b1.continue");
    if (extra > 0) return t("pages.deck.done.more", { count: extra });
    return t(bar.done > 0 ? "pages.b1.continue" : "start");
  }

  function todayLine(): string {
    if (isOnlyNew) return t("pages.b1.todayNew", { count: offer.fresh });
    if (bar.done > 0) return t("pages.b1.todayDone", { number: bar.done, total: bar.total });
    return t("pages.b1.today", { count: bar.total, number: bar.total });
  }

  return (
    <Box>
      <BoxHeading inset={IN_BOX}>{t("pages.mixed.heading")}</BoxHeading>
      {/* No cards at all: all are started and none is due. */}
      {bar.total > 0 && (
        <WholeWords inset={IN_BOX} style={[styles.today, { color: ink }]}>
          {todayLine()}
        </WholeWords>
      )}
      {bar.done > 0 && <ProgressBar value={bar.done} max={bar.total} />}
      {/* About the day, not about a running session, so that it fits the bar. */}
      {!isOnlyNew && (
        <WholeWords inset={IN_BOX} style={[styles.text, { color: ink }]}>
          {todayText(t, offer, bar.done)}
        </WholeWords>
      )}
      {!isRunning && offer.due > MAX_DUE && (
        <WholeWords inset={IN_BOX} style={[styles.text, { color: ink }]}>
          {t("pages.deck.maxDue", { number: MAX_DUE })}
        </WholeWords>
      )}
      {(isRunning || !isDone || extra > 0) && (
        <View style={styles.button}>
          <Button kind="main" onPress={() => firstTap(practice)}>
            {buttonText()}
          </Button>
        </View>
      )}
    </Box>
  );
}

const styles = StyleSheet.create({
  today: { fontSize: 18, lineHeight: 26, fontWeight: "700" },
  text: { fontSize: 16, lineHeight: 24 },
  button: { marginTop: 12 },
});
