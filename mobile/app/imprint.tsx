import { LegalSection } from "../src/components/legal-section";
import { Screen } from "../src/components/screen";
import { ScrollProvider } from "../src/scroll";

/** Only for the app. The site has its own text. */
export default function Imprint() {
  return (
    <ScrollProvider>
      <Screen>
        <LegalSection name="imprint.sections.owner" />
        <LegalSection name="imprint.sections.contact" />
        <LegalSection name="imprint.sections.responsible" />
        <LegalSection name="imprint.sections.independent" />
      </Screen>
    </ScrollProvider>
  );
}
