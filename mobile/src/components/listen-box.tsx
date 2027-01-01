import { StyleSheet, View } from "react-native";
import { useT } from "../../../src/i18n";
import type { B1Text } from "../b1-text";
import { firstTap } from "../first-tap";
import { play, silence, useGermanVoice, useIsPlaying } from "../speech";
import { Box } from "./box";
import { Button } from "./button";
import { CheckBox } from "./check-box";
import { ListenTime } from "./listen-time";
import { Paragraph } from "./paragraph";

/** Plays a text as often as the user wants. "isMain": it is the next thing to do. */
export function ListenBox({
  text: { slug, paragraphs },
  isMain = false,
  isSlow,
  onSlow,
  onPlay,
}: {
  text: B1Text;
  isMain?: boolean;
  isSlow: boolean;
  onSlow: (isSlow: boolean) => void;
  onPlay?: () => void;
}) {
  const t = useT();
  const voice = useGermanVoice();
  const isPlaying = useIsPlaying(slug);
  if (voice === null) return <Paragraph>{t("app.voice.missing")}</Paragraph>;

  const text = paragraphs.map(({ de }) => de).join("\n");
  const start = (slowly: boolean) => play(slug, text, slowly);

  function handlePress() {
    if (isPlaying) return silence();
    start(isSlow);
    onPlay?.();
  }

  function handleSlow() {
    onSlow(!isSlow);
    if (isPlaying) start(!isSlow); // the speed of a running voice cannot change
    else silence(); // the time after the end was the one of the other speed
  }

  return (
    <Box>
      <Button
        kind={isMain ? "main" : "normal"}
        disabled={!voice}
        onPress={() => firstTap(handlePress)}
      >
        {t(isPlaying ? "app.voice.stop" : "app.voice.listen")}
      </Button>
      <ListenTime id={slug} text={text} isSlow={isSlow} />
      <View style={styles.speed}>
        <CheckBox label={t("app.voice.slower")} checked={isSlow} onPress={handleSlow} />
      </View>
    </Box>
  );
}

const styles = StyleSheet.create({
  speed: { marginTop: 8, marginBottom: -8 },
});
