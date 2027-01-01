import { StyleSheet } from "react-native";
import { textsFor, type B1Text } from "../b1-text";
import { useLanguage, useT } from "../../../src/i18n";
import { openText } from "../open";
import { useGermanVoice } from "../speech";
import { tint, useTheme } from "../theme";
import { Paragraph } from "./paragraph";
import { Row, RowBox, WithIcon } from "./rows";
import { Screen } from "./screen";
import { LISTEN } from "./speaker";
import { LineIcon } from "./tab-icon";
import { WholeWords } from "./text";

const PATHS = {
  read: "M12 6.5C10 5 7 4.5 3.5 4.5v13.5c3.5 0 6.5.5 8.5 2 2-1.5 5-2 8.5-2V4.5C17 4.5 14 5 12 6.5zM12 6.5V20",
  listen: LISTEN,
};

/** All texts to read and to listen to. */
export function Texts() {
  const t = useT();
  const hasVoice = useGermanVoice() !== null;

  return (
    <Screen>
      <RowBox>
        {textsFor(hasVoice).map((text, index) => (
          <TextRow key={text.slug} text={text} hasLine={index > 0} />
        ))}
      </RowBox>
      {!hasVoice && <Paragraph>{t("app.voice.missing")}</Paragraph>}
    </Screen>
  );
}

function TextRow({ text: { slug, kind, title }, hasLine }: { text: B1Text; hasLine: boolean }) {
  const t = useT();
  const language = useLanguage();
  const { ink, muted, link } = useTheme();

  return (
    <Row
      aria-label={`${title[language]}, ${t(`app.texts.kinds.${kind}`)}`}
      hasLine={hasLine}
      onPress={() => openText(slug)}
    >
      <WithIcon icon={<LineIcon path={PATHS[kind]} color={link} />} ground={tint(link)}>
        {(inset) => (
          <>
            <WholeWords inset={inset} style={[styles.text, styles.title, { color: ink }]}>
              {title[language]}
            </WholeWords>
            <WholeWords inset={inset} style={[styles.text, { color: muted }]}>
              {t(`app.texts.kinds.${kind}`)}
            </WholeWords>
          </>
        )}
      </WithIcon>
    </Row>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: 16, lineHeight: 24 },
  title: { fontWeight: "700" },
});
