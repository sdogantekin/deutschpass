import { Pressable, StyleSheet, View } from "react-native";
import { useT } from "../../../src/i18n";
import { firstTap } from "../first-tap";
import { setReminder, useReminderStatus } from "../reminder";
import { useTheme } from "../theme";
import { Box, IN_BOX } from "./box";
import { MAX_SCALE } from "./box-heading";
import { WholeWords } from "./text";

const SWITCH = 52;
const GAP = 16;

/** Turns the daily reminder on and off. */
export function ReminderBox() {
  const t = useT();
  const { ink, muted, link, card } = useTheme();
  const status = useReminderStatus();
  const isOn = status === "on";
  const name = t("app.reminder.switch");

  return (
    <Box>
      <Pressable
        role="switch"
        aria-checked={isOn}
        aria-label={name}
        accessibilityHint={status === "forbidden" ? t("app.reminder.toSettings") : undefined}
        onPress={() => firstTap(() => void setReminder(!isOn))}
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      >
        <WholeWords
          inset={IN_BOX + SWITCH + GAP}
          maxScale={MAX_SCALE}
          style={[styles.name, { color: ink }]}
        >
          {name}
        </WholeWords>
        {/* On: filled, and the knob is on the right. */}
        <View
          style={[
            styles.switch,
            isOn ? [styles.on, { backgroundColor: link, borderColor: link }] : { borderColor: muted },
          ]}
        >
          <View style={[styles.knob, { backgroundColor: isOn ? card : muted }]} />
        </View>
      </Pressable>
    </Box>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 48, flexDirection: "row", alignItems: "center", gap: GAP },
  pressed: { opacity: 0.6 },
  name: { flex: 1, fontSize: 20, lineHeight: 28, fontWeight: "700" },
  switch: { width: SWITCH, height: 32, justifyContent: "center", padding: 4, borderWidth: 2, borderRadius: 16 },
  on: { alignItems: "flex-end" },
  knob: { width: 20, height: 20, borderRadius: 10 },
});
