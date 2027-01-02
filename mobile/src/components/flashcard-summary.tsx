import type { Ref } from "react";
import { StyleSheet, View } from "react-native";
import type { Card } from "../../../src/b1/card";
import type { CardSession } from "../../../src/b1/card-session";
import { ALL_CARDS } from "../../../src/b1/decks";
import { cardsForToday, isDayDone } from "../../../src/b1/selection";
import { nextStep, sessionReport } from "../../../src/b1/session-view";
import { deckStats } from "../../../src/b1/stats";
import { offerText } from "../../../src/components/offer-text";
import { useLanguage, useT } from "../../../src/i18n";
import { addDays } from "../../../src/lib/day";
import type { Progress } from "../../../src/progress";
import { firstTap } from "../first-tap";
import { useOpenInTab } from "../open";
import { useTheme } from "../theme";
import { useReminderQuestion } from "../use-reminders";
import { BoxHeading } from "./box-heading";
import { Button, SmallButton } from "./button";
import { Celebration } from "./celebration";
import { CountUp } from "./count-up";
import { DeckProgress } from "./deck-progress";
import { Screen } from "./screen";
import { SideBySide } from "./side-by-side";
import { StreakMoment } from "./streak-moment";
import { Text, WholeWords } from "./text";

/** The report after a session or a practice round, with exactly one next step (D41). */
export function FlashcardSummary({
  session,
  title,
  cards,
  progress,
  today,
  headingRef,
  onPractice,
  onMoreCards,
}: {
  session: CardSession; // finished
  title: string; // of the deck or of the mixed session
  cards: Card[]; // of the deck, or all cards
  progress: Progress;
  today: string;
  headingRef: Ref<View>;
  onPractice: (cardIds: string[]) => void;
  onMoreCards: (newCount: number) => void;
}) {
  const t = useT();
  const { ink } = useTheme();
  const text = [styles.text, { color: ink }];
  const { practice } = session;
  const report = sessionReport(session);
  const offer = cardsForToday(ALL_CARDS, progress, today);
  // A round never leads to another one.
  const step = nextStep(practice ? 0 : report.hardIds.length, offer);
  const isGoalReached = !practice && isDayDone(ALL_CARDS, progress, today);
  const dueTomorrow = deckStats(ALL_CARDS, progress.cards, addDays(today, 1)).due;
  const isOnlyNewTomorrow = step === "tomorrow" && dueTomorrow === 0 && offer.unseen > 0;
  useReminderQuestion();
  const openInTab = useOpenInTab();
  const toDecks = () => firstTap(() => openInTab("/b1"));

  function stepButton() {
    if (step === "tomorrow") {
      return <Button onPress={toDecks}>{t("pages.deck.toDecks")}</Button>;
    }
    return step === "practice" ? (
      <Button kind="main" onPress={() => onPractice(report.hardIds)}>
        {t("pages.deck.practice.start", { count: report.hardIds.length })}
      </Button>
    ) : (
      <Button kind="main" onPress={() => onMoreCards(offer.fresh)}>
        {t("pages.deck.report.toMixed")}
      </Button>
    );
  }

  function comeBack() {
    if (isOnlyNewTomorrow) return "pages.deck.report.onlyNewTomorrow";
    return offer.unseen > 0 ? "pages.deck.report.comeBack" : "pages.mixed.allStarted";
  }

  return (
    <Screen bar={stepButton()}>
      <View style={styles.part}>
        {isGoalReached && <Celebration occasion={`goal ${today}`} />}
        <BoxHeading ref={headingRef}>
          {t(practice ? "pages.deck.practice.done" : "pages.deck.report.heading")}
        </BoxHeading>
        {/* A result, so it is here, whatever the next step is. */}
        {isGoalReached && (
          <WholeWords inset={32} style={[text, styles.bold]}>
            {t("pages.b1.done")}
          </WholeWords>
        )}
        <WholeWords inset={32} style={text}>
          {practice
            ? t("pages.deck.practice.words", { count: report.cards })
            : t("pages.deck.report.cards", { deck: title, count: report.cards })}
        </WholeWords>
      </View>
      <StreakMoment />
      {!practice && (
        <SessionResult session={session} report={report} cards={cards} progress={progress} today={today} />
      )}
      <View style={styles.part}>
        {/* With cards left for today, the number would be true only without them. */}
        {step !== "more_cards" && !isOnlyNewTomorrow && (
          <WholeWords inset={32} style={text}>
            {t(
              practice && dueTomorrow > 0
                ? "pages.deck.practice.tomorrow"
                : "pages.deck.report.tomorrow",
              { count: dueTomorrow },
            )}
          </WholeWords>
        )}
        {/* After a round, the number of cards says enough. */}
        {step === "tomorrow" && !(practice && dueTomorrow > 0) && (
          <WholeWords inset={32} style={[text, styles.bold]}>
            {t(comeBack())}
          </WholeWords>
        )}
        {step === "more_cards" && (
          <WholeWords inset={32} style={text}>
            {t("pages.deck.report.moreCards", { cards: offerText(t, offer) })}
          </WholeWords>
        )}
        {step !== "tomorrow" && (
          <SmallButton onPress={toDecks}>{t("pages.deck.toDecks")}</SmallButton>
        )}
      </View>
    </Screen>
  );
}

function SessionResult({
  session,
  report,
  cards,
  progress,
  today,
}: {
  session: CardSession;
  report: ReturnType<typeof sessionReport>;
  cards: Card[];
  progress: Progress;
  today: string;
}) {
  const t = useT();
  const language = useLanguage();
  const { ink, card: ground, line } = useTheme();
  const hardCards = report.hardIds.flatMap((id) => cards.find((card) => card.id === id) ?? []);

  return (
    <>
      <SideBySide>
        {(["remembered", "again"] as const).map((result) => (
          <View
            key={result}
            accessible
            aria-label={`${t(`pages.deck.report.${result}`)}: ${report[result]}`}
            style={[styles.result, { backgroundColor: ground, borderColor: line }]}
          >
            <Text style={[styles.number, { color: ink }]}>
              <CountUp value={report[result]} of={session} />
            </Text>
            <WholeWords inset={60} style={[styles.small, { color: ink }]}>
              {t(`pages.deck.report.${result}`)}
            </WholeWords>
          </View>
        ))}
      </SideBySide>
      {hardCards.length > 0 && (
        <View style={styles.part}>
          <BoxHeading>{t("pages.deck.report.hardWords")}</BoxHeading>
          {hardCards.map((card) => (
            <View key={card.id} style={[styles.word, { borderColor: line }]}>
              {/* Two texts, because an iPhone reads each one in one language only. */}
              <WholeWords
                inset={32}
                accessibilityLanguage="de"
                style={[styles.text, styles.bold, { color: ink }]}
              >
                {card.article ? `${card.article} ${card.de}` : card.de}
              </WholeWords>
              <WholeWords
                inset={32}
                accessibilityLanguage={language}
                style={[styles.text, { color: ink }]}
              >
                {card[language]}
              </WholeWords>
            </View>
          ))}
        </View>
      )}
      <DeckProgress cards={cards} progress={progress} today={today} isResult />
    </>
  );
}

const styles = StyleSheet.create({
  part: { gap: 8 },
  text: { fontSize: 16, lineHeight: 24 },
  bold: { fontWeight: "700" },
  small: { fontSize: 14, lineHeight: 20, textAlign: "center" },
  result: {
    flexGrow: 1,
    alignItems: "center",
    paddingHorizontal: 4,
    paddingVertical: 8,
    borderWidth: 2,
    borderRadius: 12,
  },
  number: { fontSize: 24, lineHeight: 32, fontWeight: "700" },
  word: { paddingBottom: 8, borderBottomWidth: 1 },
});
