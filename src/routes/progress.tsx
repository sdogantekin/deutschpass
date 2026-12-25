import type { MetaArgs } from "react-router";
import { BackupBox } from "../components/backup-box";
import { MyProgress, NoProgress } from "../components/my-progress";
import { PageHeading } from "../components/page-heading";
import { StorageNotice } from "../components/storage-notice";
import { useT } from "../i18n";
import { pageMeta } from "../lib/page-meta";
import { useToday } from "../lib/use-today";
import { useProgress } from "../progress";
import { isReturning } from "../progress/progress";

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "progress");
}

export default function ProgressPage() {
  const t = useT();
  const progress = useProgress()?.progress;
  const today = useToday();
  const isReady = !!progress && !!today;

  return (
    <>
      <StorageNotice />
      <PageHeading>{t("pages.progress.heading")}</PageHeading>
      {isReady && isReturning(progress) ? (
        <MyProgress progress={progress} today={today} />
      ) : (
        // Also the prerendered page. app.css hides it from returning users.
        <div className={isReady ? "" : "until-progress"}>
          {!isReady && <p className="loading-note">{t("loading")}</p>}
          <NoProgress />
        </div>
      )}
      <BackupBox />
    </>
  );
}
