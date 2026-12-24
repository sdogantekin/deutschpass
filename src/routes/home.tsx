import { useState } from "react";
import { useLocation, type MetaArgs } from "react-router";
import { FirstQuestion } from "../components/first-question";
import { HomeToday } from "../components/home-today";
import { PageHeading } from "../components/page-heading";
import { SectionLink } from "../components/section-link";
import { StorageNotice } from "../components/storage-notice";
import { Streak } from "../components/streak";
import { useT } from "../i18n";
import { pageMeta } from "../lib/page-meta";
import { useToday } from "../lib/use-today";
import { useProgress } from "../progress";
import { isReturning } from "../progress/progress";

// Recorded in docs/sources.md.
const BAMF_URL =
  "https://www.bamf.de/DE/Themen/Integration/ZugewanderteTeilnehmende/Einbuergerung/einbuergerung-node.html";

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
      {/* The other language is a new page, also after the first answer (D47). */}
      <HomeView key={useLocation().pathname} />
    </>
  );
}

function HomeView() {
  const t = useT();
  const progress = useProgress()?.progress;
  const today = useToday();
  // The first answer makes the user a returning one, but the view stays.
  const [answer, setAnswer] = useState<number | null>(null);

  if (progress && today && answer === null && isReturning(progress)) {
    return (
      <>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <PageHeading>{t("pages.home.today")}</PageHeading>
          <Streak />
        </div>
        <HomeToday progress={progress} today={today} />
      </>
    );
  }
  // Also the prerendered page. app.css hides it from returning users.
  const isReady = !!progress && !!today;
  return (
    <div className={isReady ? undefined : "until-progress"}>
      {!isReady && <p className="loading-note">{t("loading")}</p>}
      <PageHeading small>{t("pages.home.heading")}</PageHeading>
      <p className="mt-1 text-muted">{t("pages.home.intro")}</p>
      <FirstQuestion chosen={answer} onChoose={setAnswer} />
      <p className="mt-6">{t("pages.home.noteBefore")}</p>
      <ul className="mt-3 divide-y-2 divide-line rounded-2xl border-2 border-line bg-card">
        <SectionLink page="test">
          <span lang="de" className="text-muted">
            {t("pages.test.german")}
          </span>
        </SectionLink>
        <SectionLink page="b1">
          <span className="text-muted">{t("pages.b1.subtitle")}</span>
        </SectionLink>
      </ul>
      <p className="mt-4">{t("pages.home.noteAfter")}</p>
      <a
        href={BAMF_URL}
        hrefLang="de"
        className="inline-flex min-h-11 items-center text-link underline underline-offset-4"
      >
        {t("pages.home.bamf")}
      </a>
    </div>
  );
}
