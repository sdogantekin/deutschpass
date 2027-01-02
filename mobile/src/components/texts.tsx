import { StyleSheet, View } from "react-native";
import { TEXT_KINDS, type B1Text } from "../../../src/b1/text";
import { TEXTS } from "../../../src/b1/texts";
import { useLanguage, useT } from "../../../src/i18n";
import { openText } from "../open";
import { tint, useTheme } from "../theme";
import { BoxHeading } from "./box-heading";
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

  return (
    <Screen>
      {TEXT_KINDS.map((kind) => (
        <View key={kind} style={styles.group}>
          <BoxHeading>{t(`pages.texts.kinds.${kind}`)}</BoxHeading>
          <RowBox>
            {TEXTS.filter((text) => text.kind === kind).map((text, index) => (
              <TextRow key={text.slug} text={text} hasLine={index > 0} />
            ))}
          </RowBox>
        </View>
      ))}
    </Screen>
  );
}

function TextRow({ text: { slug, kind, title }, hasLine }: { text: B1Text; hasLine: boolean }) {
  const language = useLanguage();
  const { ink, link } = useTheme();

  return (
    <Row aria-label={title[language]} hasLine={hasLine} onPress={() => openText(slug)}>
      <WithIcon icon={<LineIcon path={PATHS[kind]} color={link} />} ground={tint(link)}>
        {(inset) => (
          <WholeWords inset={inset} style={[styles.title, { color: ink }]}>
            {title[language]}
          </WholeWords>
        )}
      </WithIcon>
    </Row>
  );
}

const styles = StyleSheet.create({
  group: { gap: 12 },
  title: { fontSize: 16, lineHeight: 24, fontWeight: "700" },
});
