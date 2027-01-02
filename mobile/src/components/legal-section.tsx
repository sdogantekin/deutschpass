import { StyleSheet, View } from "react-native";
import { useT } from "../../../src/i18n";
import { BoxHeading } from "./box-heading";
import { Paragraph } from "./paragraph";
import { WebLink } from "./web-link";

// Each in a text of its own: an email address can be tapped, and a phone reads a text in
// one language only.
const PARTS = /([\w.]+@[\w.]+\w|Berliner Beauftragte für Datenschutz und Informationsfreiheit\.)/;

type Name =
  | `imprint.sections.${"owner" | "contact" | "responsible" | "independent"}`
  | `privacy.sections.${"summary" | "controller" | "storage" | "backups" | "file" | "reminder" | "sharing" | "stores" | "links" | "rights" | "changes"}`;

/** A part of a legal screen. In the text, an empty line starts a new paragraph. */
export function LegalSection({ name }: { name: Name }) {
  const t = useT();
  const parts = t(`app.${name}.text`)
    .split("\n\n")
    .flatMap((paragraph) => paragraph.split(PARTS))
    .map((part) => part.trim())
    .filter(Boolean);

  return (
    <View style={styles.section}>
      <BoxHeading>{t(`app.${name}.heading`)}</BoxHeading>
      {parts.map((part) =>
        part.includes("@") ? (
          <WebLink key={part} url={`mailto:${part}`} isOneWord>
            {part}
          </WebLink>
        ) : (
          <Paragraph key={part} language={PARTS.test(part) ? "de" : undefined}>
            {part}
          </Paragraph>
        ),
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 12 },
});
