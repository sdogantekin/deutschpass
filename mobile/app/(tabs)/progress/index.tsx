import { useT } from "../../../../src/i18n";
import { isReturning } from "../../../../src/progress/progress";
import { AppLinks } from "../../../src/components/app-links";
import { BackupBox } from "../../../src/components/backup-box";
import { MyProgress, NoProgress } from "../../../src/components/my-progress";
import { ReminderBox } from "../../../src/components/reminder-box";
import { StartScreen } from "../../../src/components/start-screen";
import { useLearner } from "../../../src/use-learner";

export default function MyProgressScreen() {
  const t = useT();
  const hasProgress = isReturning(useLearner().progress);

  return (
    <StartScreen heading={t("pages.progress.heading")}>
      {hasProgress ? <MyProgress /> : <NoProgress />}
      <ReminderBox />
      <BackupBox />
      <AppLinks />
    </StartScreen>
  );
}
