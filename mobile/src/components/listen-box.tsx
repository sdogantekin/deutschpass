import LENGTHS from "../../../content/b1/audio/texts.json";
import { useT } from "../../../src/i18n";
import { pause, play, rateOf, seek, setSlow, useIsPlaying, usePlace } from "../audio";
import type { B1Text } from "../b1-text";
import { firstTap } from "../first-tap";
import { Box } from "./box";
import { Button } from "./button";
import { CheckBox } from "./check-box";
import { PlayBar } from "./play-bar";

/** Plays a text as often as the user wants. "isMain": it is the next thing to do. */
export function ListenBox({
  text: { slug },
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
  const name = `texts/${slug}`;
  const isPlaying = useIsPlaying(name);
  const length = (LENGTHS as Record<string, { seconds: number }>)[slug].seconds;
  const at = Math.min(usePlace(name), length);
  const isOpen = at > 0 && at < length; // not at the start or the end
  const rate = rateOf(isSlow);

  function handlePress() {
    if (isPlaying) return pause();
    play(name, isOpen ? at : 0, isSlow);
    onPlay?.();
  }

  function handleSlow() {
    onSlow(!isSlow);
    setSlow(!isSlow);
  }

  return (
    <Box>
      <Button kind={isMain ? "main" : "normal"} onPress={() => firstTap(handlePress)}>
        {t(`app.voice.${isPlaying ? "pause" : isOpen ? "resume" : "listen"}`)}
      </Button>
      <PlayBar
        at={at / rate}
        length={length / rate}
        isPlaying={isPlaying}
        onSeek={(next) => seek(name, next * rate)}
      >
        <CheckBox label={t("app.voice.slower")} checked={isSlow} onPress={handleSlow} />
      </PlayBar>
    </Box>
  );
}
