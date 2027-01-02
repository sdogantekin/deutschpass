import { useEffect, useRef, useState, type ReactNode } from "react";
import { Modal, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { firstTap } from "../first-tap";
import { useTheme } from "../theme";
import { BoxHeading } from "./box-heading";
import { Button } from "./button";

const TRY_AGAIN_MS = 700; // longer than the dialog needs to appear
const AROUND = 76; // from the edges of the screen to the text

/** Asks before a final step. Show it only while asking. The back key of Android is "back" too. */
export function ConfirmDialog({
  heading,
  children,
  backLabel,
  confirmLabel,
  onBack,
  onConfirm,
}: {
  heading: string;
  children: ReactNode;
  backLabel: string;
  confirmLabel: string;
  onBack: () => void;
  onConfirm: () => void;
}) {
  const { page, line } = useTheme();
  const { top, bottom } = useSafeAreaInsets();
  const isShown = useRef(false);
  const isAnswered = useRef(false);
  const [attempt, setAttempt] = useState(0);

  // An iPhone ignores a dialog while the file picker is still closing. Then try again.
  useEffect(() => {
    const interval = setInterval(() => {
      if (isShown.current) clearInterval(interval);
      else setAttempt((number) => number + 1);
    }, TRY_AGAIN_MS);
    return () => clearInterval(interval);
  }, []);

  /** Only the first answer counts, also if a second tap comes before the dialog is gone. */
  function answer(action: () => void) {
    if (isAnswered.current) return;
    isAnswered.current = true;
    action();
  }

  return (
    <Modal
      key={attempt}
      testID="dialog"
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onShow={() => (isShown.current = true)}
      onRequestClose={() => answer(onBack)}
    >
      <View
        aria-modal
        style={[styles.behind, { paddingTop: top + 16, paddingBottom: bottom + 16 }]}
      >
        <View style={[styles.dialog, { backgroundColor: page, borderColor: line }]}>
          <ScrollView contentContainerStyle={styles.content}>
            <BoxHeading inset={AROUND}>{heading}</BoxHeading>
            {children}
            {/* The safe choice comes first. */}
            <View style={styles.buttons}>
              <Button kind="safe" onPress={() => firstTap(() => answer(onBack))}>
                {backLabel}
              </Button>
              <Button onPress={() => firstTap(() => answer(onConfirm))}>{confirmLabel}</Button>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  behind: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 16,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
  },
  dialog: { flexShrink: 1, borderWidth: 2, borderRadius: 16 },
  content: { gap: 12, padding: 20 },
  buttons: { gap: 12, marginTop: 8 },
});
