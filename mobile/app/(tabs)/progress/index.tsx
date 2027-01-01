import { tipProgress } from "../../../../src/b1/tip-progress";
import { useT } from "../../../../src/i18n";
import { useProgress } from "../../../../src/progress";
import { BackupBox } from "../../../src/components/backup-box";
import { FactBox } from "../../../src/components/fact-box";
import { StartScreen } from "../../../src/components/start-screen";

export default function MyProgress() {
  const t = useT();
  const { number, total } = tipProgress(useProgress()?.progress.tips);

  return (
    <StartScreen heading={t("pages.progress.heading")}>
      <FactBox
        name={t("pages.tips.heading")}
        fact={t("pages.tips.done", { number, total })}
      />
      <BackupBox />
    </StartScreen>
  );
}
