import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { closeFinishedGame } from "../../../src/b1/game-session";
import { useT } from "../../../src/i18n";
import { firstTap } from "../first-tap";
import { useTheme } from "../theme";
import { Box, IN_BOX } from "./box";
import { BoxHeading } from "./box-heading";
import { Button } from "./button";
import { DarkBox } from "./dark-box";
import { GamePicture } from "./game-picture";
import { WholeWords } from "./text";

/** The word game on the page German B1. */
export function GameBox() {
  const t = useT();
  const { ink } = useTheme();
  const play = () =>
    firstTap(() => {
      closeFinishedGame();
      router.navigate("/game");
    });

  return (
    <Box>
      <BoxHeading inset={IN_BOX}>{t("pages.game.heading")}</BoxHeading>
      <WholeWords inset={IN_BOX} style={[styles.text, { color: ink }]}>
        {t("pages.game.short")}
      </WholeWords>
      <View style={styles.parts}>
        {/* The button below does the same, so this is not a second one for screen readers. */}
        <Pressable accessible={false} focusable={false} onPress={play}>
          <DarkBox>
            <GamePicture />
          </DarkBox>
        </Pressable>
        <Button onPress={play}>{t("pages.game.play")}</Button>
      </View>
    </Box>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: 16, lineHeight: 24 },
  parts: { gap: 12, marginTop: 12 },
});
