import { Pressable, StyleSheet, useColorScheme, useWindowDimensions, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { PICTURES } from "../../../src/b1/deck-pictures";
import { cardsForToday } from "../../../src/b1/selection";
import { offerText } from "../../../src/components/offer-text";
import { FACTS, type DeckSummary } from "../../../src/content-facts";
import { useLanguage, useT } from "../../../src/i18n";
import { firstTap } from "../first-tap";
import { openDeck } from "../open";
import { tint, useTheme } from "../theme";
import { useLearner } from "../use-learner";
import { Text, WholeWords } from "./text";

const GAP = 12;
const AROUND = 32; // the edges of the screen
const IN_DECK = 28; // the edges of a deck
const MIN_WIDTH = 128; // at the normal text size

/** All decks: two beside each other, but with large text below each other. */
export function DeckList() {
  const { width, fontScale } = useWindowDimensions();
  const room = width - AROUND;
  const columns = Math.max(1, Math.floor((room + GAP) / (MIN_WIDTH * fontScale + GAP)));
  const deckWidth = Math.floor((room + GAP) / columns) - GAP;

  return (
    <View style={styles.list}>
      {FACTS.decks.map((deck) => (
        <DeckLink key={deck.id} deck={deck} width={deckWidth} />
      ))}
    </View>
  );
}

/** One deck: its color, drawing, name, and started words. */
function DeckLink({ deck, width }: { deck: DeckSummary; width: number }) {
  const t = useT();
  const language = useLanguage();
  const { ink } = useTheme();
  const scheme = useColorScheme() === "dark" ? "dark" : "light";
  const screenWidth = useWindowDimensions().width;
  const { progress, today } = useLearner();
  const { due, unseen } = cardsForToday(deck.cards, progress, today);
  const total = deck.cards.length;
  const started = `${total - unseen} / ${total}`;
  const dueText = offerText(t, { due, fresh: 0 });
  const title = deck.title[language];
  const color = PICTURES[deck.id]?.[scheme] ?? ink;

  return (
    <Pressable
      role="button"
      aria-label={[title, `${t("pages.b1.started")} ${started}`, dueText].filter(Boolean).join(", ")}
      onPress={() => firstTap(() => openDeck(deck.id))}
      style={({ pressed }) => [
        styles.deck,
        { width, backgroundColor: tint(color), borderColor: pressed ? color : tint(color, 0.3) },
      ]}
    >
      <Svg width={40} height={40} viewBox="0 0 24 24">
        <Path
          d={PICTURES[deck.id]?.path}
          fill={color}
          fillOpacity={0.15}
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
      <WholeWords
        inset={screenWidth - width + IN_DECK}
        isLarge // in a narrow box
        style={[styles.title, { color: ink }]}
      >
        {title}
      </WholeWords>
      <Text style={[styles.text, { color: ink }]}>{started}</Text>
      {due > 0 && <Text style={[styles.text, styles.bold, { color: ink }]}>{dueText}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  list: { flexDirection: "row", flexWrap: "wrap", gap: GAP },
  deck: { alignItems: "flex-start", padding: 12, borderWidth: 2, borderRadius: 16 },
  title: { marginTop: 8, marginBottom: 4, fontSize: 16, lineHeight: 20, fontWeight: "700" },
  text: { fontSize: 14, lineHeight: 20 },
  bold: { fontWeight: "700" },
});
