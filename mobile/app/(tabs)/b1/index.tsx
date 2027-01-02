import { StyleSheet, View } from "react-native";
import { useT } from "../../../../src/i18n";
import { BoxHeading } from "../../../src/components/box-heading";
import { DeckList } from "../../../src/components/deck-list";
import { GameBox } from "../../../src/components/game-box";
import { LessonsBox } from "../../../src/components/lessons-box";
import { MixedCards } from "../../../src/components/mixed-cards";
import { StartScreen } from "../../../src/components/start-screen";
import { Streak } from "../../../src/components/streak";
import { TextsBox } from "../../../src/components/texts-box";

export default function GermanB1() {
  const t = useT();

  return (
    <StartScreen heading={t("pages.b1.heading")} beside={<Streak />}>
      <MixedCards />
      <LessonsBox />
      <TextsBox />
      <GameBox />
      <View style={styles.decks}>
        <BoxHeading>{t("pages.b1.decks")}</BoxHeading>
        <DeckList />
      </View>
    </StartScreen>
  );
}

const styles = StyleSheet.create({
  decks: { gap: 12 },
});
