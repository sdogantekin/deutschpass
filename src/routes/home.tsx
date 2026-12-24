import { useState } from "react";
import { useLocation, type MetaArgs } from "react-router";
import { FirstQuestion } from "../components/first-question";
import { HomeToday } from "../components/home-today";
import { PageHeading } from "../components/page-heading";
import { SectionIntro } from "../components/section-box";
import { StorageNotice } from "../components/storage-notice";
import { useT } from "../i18n";
import { pageMeta } from "../lib/page-meta";
import { useToday } from "../lib/use-today";
import { useProgress } from "../progress";
import { isReturning } from "../progress/progress";

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "home");
}

export default function Home() {
  const status = useProgress()?.status;

  return (
    <>
      {/* Otherwise a returning user would not know why the progress is gone. A
          new user gets the notice about blocked storage on the next page. */}
      {status === "newer" && <StorageNotice />}
      {/* The other language is a new page, also after the first answer (D53). */}
      <HomeView key={useLocation().pathname} />
    </>
  );
}

function HomeView() {
  const t = useT();
  const progress = useProgress()?.progress;
  const today = useToday();
  // Not saved (D53). The view stays, also if another tab saves progress now.
  const [answer, setAnswer] = useState<number | null>(null);

  if (progress && today && answer === null && isReturning(progress)) {
    return (
      <>
        <PageHeading hidden>{t("pages.home.returning")}</PageHeading>
        <HomeToday progress={progress} today={today} />
      </>
    );
  }
  // Also the prerendered page. app.css hides it from returning users.
  const isReady = !!progress && !!today;
  return (
    // On a phone, the dark box starts right below the header.
    <div className={`max-sm:first:-mt-8 ${isReady ? "" : "until-progress"}`}>
      {!isReady && <p className="loading-note">{t("loading")}</p>}
      <div className="dark-box -mx-4 px-4 pt-7 pb-8 max-sm:border-x-0 sm:mx-0 sm:rounded-2xl sm:p-8">
        <PageHeading>{t("pages.home.heading")}</PageHeading>
        <p className="mt-3 text-lg">{t("pages.home.text")}</p>
        <p className="mt-3 font-bold text-link">{t("pages.home.free")}</p>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 sm:gap-6">
        <SectionIntro section="test" />
        <SectionIntro section="b1" />
      </div>
      <FirstQuestion chosen={answer} onChoose={setAnswer} />
    </div>
  );
}
