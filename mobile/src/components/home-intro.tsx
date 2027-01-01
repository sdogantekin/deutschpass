import { StyleSheet } from "react-native";
import { useT } from "../../../src/i18n";
import { useTheme } from "../theme";
import { DarkBox } from "./dark-box";
import { FirstQuestion } from "./first-question";
import { SectionBox } from "./section-box";
import { WholeWords } from "./text";

const IN_DARK_BOX = 72;

/** For new users: what the app is, both sections, and one question to try (D52). */
export function HomeIntro() {
  const t = useT();
  const { darkBox } = useTheme();

  return (
    <>
      <DarkBox>
        <WholeWords
          inset={IN_DARK_BOX}
          isLarge
          role="heading"
          style={[styles.heading, { color: darkBox.ink }]}
        >
          {t("pages.home.heading")}
        </WholeWords>
        <WholeWords inset={IN_DARK_BOX} style={[styles.text, { color: darkBox.ink }]}>
          {t("pages.home.text")}
        </WholeWords>
        <WholeWords inset={IN_DARK_BOX} style={[styles.free, { color: darkBox.link }]}>
          {t("pages.home.free")}
        </WholeWords>
      </DarkBox>
      <SectionBox section="test" isIntro />
      <SectionBox section="b1" isIntro />
      <FirstQuestion />
    </>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 28, lineHeight: 34, fontWeight: "700" },
  text: { marginTop: 12, fontSize: 18, lineHeight: 26 },
  free: { marginTop: 12, fontSize: 16, lineHeight: 24, fontWeight: "700" },
});
