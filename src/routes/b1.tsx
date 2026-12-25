import type { MetaArgs } from "react-router";
import { DECKS } from "../b1/decks";
import { BackLink } from "../components/back-link";
import { DailyGoal } from "../components/daily-goal";
import { DeckLink } from "../components/deck-link";
import { GameLink } from "../components/game-link";
import { LessonsBox } from "../components/lessons-box";
import { MarkGerman } from "../components/mark-german";
import { MixedCards } from "../components/mixed-cards";
import { PageHeading } from "../components/page-heading";
import { Streak } from "../components/streak";
import { Week } from "../components/week";
import { useT } from "../i18n";
import { pageMeta } from "../lib/page-meta";
import { useToday } from "../lib/use-today";
import { useProgress } from "../progress";

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "b1");
}

export default function B1() {
  const t = useT();
  const progress = useProgress();
  const today = useToday();
  const isReady = !!progress && !!today;

  return (
    <>
      <BackLink to="home" />
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <PageHeading>
          <MarkGerman>{t("pages.b1.heading")}</MarkGerman>
        </PageHeading>
        <Streak />
      </div>
      <Week />
      {/* Its height depends on the progress, so app.css hides it from users with
          saved progress until that is known. Then nothing moves. */}
      <div className={`mt-5 ${isReady ? "" : "until-known"}`}>
        <div className="grid gap-5 sm:grid-cols-2">
          <MixedCards />
          <LessonsBox />
        </div>
        <GameLink />
        <section className="mt-8">
          <h2 className="text-xl font-bold">{t("pages.b1.decks")}</h2>
          <ul className="mt-3 divide-y-2 divide-line rounded-2xl border-2 border-line bg-card">
            {DECKS.map((deck) => (
              <DeckLink key={deck.id} deck={deck} />
            ))}
          </ul>
        </section>
        <DailyGoal />
      </div>
    </>
  );
}
