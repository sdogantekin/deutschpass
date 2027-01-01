import { CARD_IDS } from "../../../../src/content-facts";
import { useT } from "../../../../src/i18n";
import { useProgress } from "../../../../src/progress";
import { FactBox } from "../../../src/components/fact-box";
import { StartScreen } from "../../../src/components/start-screen";

export default function GermanB1() {
  const t = useT();
  const cards = useProgress()?.progress.cards ?? {};

  return (
    <StartScreen heading={t("pages.b1.heading")}>
      <FactBox
        name={t("pages.home.flashcards")}
        fact={t("pages.home.words", {
          number: CARD_IDS.filter(({ id }) => cards[id]).length,
          total: CARD_IDS.length,
        })}
      />
    </StartScreen>
  );
}
