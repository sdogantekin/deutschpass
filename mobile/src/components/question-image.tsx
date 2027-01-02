import { useState } from "react";
import {
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Question } from "../../../src/citizenship/question";
import { useLanguage, useT } from "../../../src/i18n";
import { firstTap } from "../first-tap";
import { QUESTION_IMAGES } from "../question-images";
import { useTheme } from "../theme";
import { Button } from "./button";

const LARGE = 800; // width of the enlarged picture, as on the site

/** The picture of a question, with a full-screen view for small details. */
export function QuestionImage({ question, file }: { question: Question; file: string }) {
  const t = useT();
  const language = useLanguage();
  const { page, line } = useTheme();
  const { top, bottom } = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [isOpen, setOpen] = useState(false);

  const source = QUESTION_IMAGES[file];
  const alt =
    question.imageAlt?.[language] ?? t("question.image.name", { number: question.number });
  const size = Image.resolveAssetSource(source);
  const open = () => firstTap(() => setOpen(true));
  const large = (
    <Image
      source={source}
      alt={alt}
      style={{ width: LARGE, height: (LARGE * size.height) / size.width }}
    />
  );

  return (
    <View style={styles.picture}>
      {/* The button below does the same, so this is not a second one for screen readers. */}
      <Pressable
        accessible={false}
        focusable={false}
        onPress={open}
        style={[styles.frame, { borderColor: line }]}
      >
        <Image source={source} alt={alt} resizeMode="contain" style={styles.image} />
      </Pressable>
      <Button onPress={open}>{t("question.image.enlarge")}</Button>
      {isOpen && (
        <Modal
          testID="large-image"
          animationType="fade"
          statusBarTranslucent
          navigationBarTranslucent
          onRequestClose={() => setOpen(false)}
        >
          <View aria-modal style={[styles.dialog, { paddingTop: top, backgroundColor: page }]}>
            <View style={styles.close}>
              <Button onPress={() => setOpen(false)}>{t("question.image.close")}</Button>
            </View>
            {/* An iPhone scrolls in both directions and zooms. Android needs two views. */}
            <ScrollView
              style={styles.white}
              minimumZoomScale={width / LARGE}
              maximumZoomScale={2}
              contentContainerStyle={[
                { paddingBottom: bottom },
                Platform.OS === "ios" && { width: LARGE },
              ]}
            >
              {Platform.OS === "ios" ? large : <ScrollView horizontal>{large}</ScrollView>}
            </ScrollView>
          </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  picture: { maxWidth: 448, gap: 8, marginTop: 20 },
  // White in dark mode too, because the pictures are.
  frame: { aspectRatio: 1, padding: 8, borderWidth: 2, borderRadius: 12, backgroundColor: "#fff" },
  image: { width: "100%", height: "100%" },
  dialog: { flex: 1 },
  close: { alignSelf: "flex-start", padding: 12 },
  white: { flex: 1, backgroundColor: "#fff" },
});
