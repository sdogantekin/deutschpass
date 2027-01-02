import { StyleSheet } from "react-native";
import { useT } from "../../../src/i18n";
import { useTheme } from "../theme";
import { Button } from "./button";
import { DarkBox } from "./dark-box";
import { GamePicture } from "./game-picture";
import { Screen } from "./screen";
import { WholeWords } from "./text";

/** The first screen of the word game. The picture shows how it works. */
export function GameStart({ onStart }: { onStart: () => void }) {
  const t = useT();
  const { darkBox } = useTheme();

  return (
    <Screen
      bar={
        <Button kind="main" onPress={onStart}>
          {t("start")}
        </Button>
      }
    >
      <DarkBox>
        <GamePicture />
        <WholeWords inset={72} style={[styles.intro, { color: darkBox.ink }]}>
          {t("pages.game.intro")}
        </WholeWords>
      </DarkBox>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { marginTop: 20, fontSize: 18, lineHeight: 26, textAlign: "center" },
});
