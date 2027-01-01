import { StyleSheet, View } from "react-native";
import { useT } from "../../../src/i18n";
import { setReminder, useReminderStatus } from "../reminder";
import { useTheme } from "../theme";
import { IN_ROW, Row, RowText } from "./rows";

const SWITCH = 52;

/** Turns the daily reminder on and off. */
export function ReminderRow() {
  const t = useT();
  const { muted, link, card } = useTheme();
  const status = useReminderStatus();
  const isOn = status === "on";
  const name = t("app.reminder.switch");

  return (
    <Row
      role="switch"
      aria-checked={isOn}
      aria-label={name}
      accessibilityHint={status === "forbidden" ? t("app.reminder.toSettings") : undefined}
      onPress={() => void setReminder(!isOn)}
      // On: filled, and the knob is on the right.
      end={
        <View
          style={[
            styles.switch,
            isOn ? [styles.on, { backgroundColor: link, borderColor: link }] : { borderColor: muted },
          ]}
        >
          <View style={[styles.knob, { backgroundColor: isOn ? card : muted }]} />
        </View>
      }
    >
      <RowText inset={IN_ROW + SWITCH}>{name}</RowText>
    </Row>
  );
}

const styles = StyleSheet.create({
  switch: {
    width: SWITCH,
    height: 32,
    marginVertical: -4, // so that the row is as high as the others
    justifyContent: "center",
    padding: 4,
    borderWidth: 2,
    borderRadius: 16,
  },
  on: { alignItems: "flex-end" },
  knob: { width: 20, height: 20, borderRadius: 10 },
});
