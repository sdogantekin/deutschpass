import { useT } from "../../src/i18n";
import { LegalSection } from "../src/components/legal-section";
import { Paragraph } from "../src/components/paragraph";
import { Screen } from "../src/components/screen";
import { ScrollProvider } from "../src/scroll";

/** Only for the app. The site has its own text. */
export default function Privacy() {
  const t = useT();

  return (
    <ScrollProvider>
      <Screen>
        <Paragraph>{t("app.privacy.updated")}</Paragraph>
        <LegalSection name="privacy.sections.summary" />
        <LegalSection name="privacy.sections.controller" />
        <LegalSection name="privacy.sections.storage" />
        <LegalSection name="privacy.sections.backups" />
        <LegalSection name="privacy.sections.file" />
        <LegalSection name="privacy.sections.reminder" />
        <LegalSection name="privacy.sections.sharing" />
        <LegalSection name="privacy.sections.stores" />
        <LegalSection name="privacy.sections.links" />
        <LegalSection name="privacy.sections.rights" />
        <LegalSection name="privacy.sections.changes" />
      </Screen>
    </ScrollProvider>
  );
}
