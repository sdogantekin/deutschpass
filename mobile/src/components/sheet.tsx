import { useEffect, type ReactNode } from "react";
import { Modal, Platform, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useT } from "../../../src/i18n";
import { firstTap } from "../first-tap";
import { endGoodMoment } from "../rating";
import { useTheme } from "../theme";
import { BoxHeading } from "./box-heading";
import { SmallButton } from "./button";

export const GRID_GAP = 8;

/** How many numbers of up to three digits fit beside each other, and how wide each box is. */
export function useGrid() {
  const { width, fontScale } = useWindowDimensions();
  const room = width - 32 + GRID_GAP;
  const columns = Math.max(1, Math.min(5, Math.floor(room / (44 * fontScale + GRID_GAP))));
  return { columns, cellWidth: Math.floor(room / columns) - GRID_GAP };
}

/**
 * A list above the screen. Show it only while it is open. To move the focus of the screen
 * reader afterwards, show it with "isClosing" until "onClosed" on an iPhone, which first
 * gives the focus back to where it was. Android does not, and never calls "onClosed".
 */
export function Sheet({
  heading,
  isClosing = false,
  onClose,
  onClosed,
  children,
}: {
  heading: string;
  isClosing?: boolean;
  onClose: () => void;
  onClosed?: () => void;
  children: ReactNode;
}) {
  const t = useT();
  const { page, line } = useTheme();
  const { top } = useSafeAreaInsets();
  useEffect(endGoodMoment, []); // so that the rating window does not open over it

  return (
    <Modal
      testID="sheet"
      visible={!isClosing}
      animationType="slide"
      presentationStyle="pageSheet"
      allowSwipeDismissal
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
      onDismiss={isClosing ? onClosed : undefined}
    >
      <View
        aria-modal
        style={[
          styles.sheet,
          // On an iPhone, the sheet begins below the status bar.
          { paddingTop: Platform.OS === "android" ? top : 8, backgroundColor: page },
        ]}
      >
        <View style={[styles.header, { borderColor: line }]}>
          <View style={styles.heading}>
            <BoxHeading>{heading}</BoxHeading>
          </View>
          <SmallButton onPress={() => firstTap(onClose)}>{t("question.image.close")}</SmallButton>
        </View>
        {children}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  sheet: { flex: 1 },
  header: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    columnGap: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  heading: { flexShrink: 1 },
});
