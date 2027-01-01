import { countAnswered } from "../../../../src/citizenship/stats";
import { questionTotal } from "../../../../src/content-facts";
import { useT } from "../../../../src/i18n";
import { useProgress } from "../../../../src/progress";
import { FactBox } from "../../../src/components/fact-box";
import { StartScreen } from "../../../src/components/start-screen";

export default function Home() {
  const t = useT();
  const progress = useProgress()?.progress;

  return (
    <StartScreen heading={t("pages.home.heading")}>
      <FactBox
        name={t("pages.home.practice")}
        fact={t("pages.home.questions", {
          number: progress ? countAnswered(progress) : 0,
          total: questionTotal(progress?.state ?? null),
        })}
      />
    </StartScreen>
  );
}
