import { useEffect } from "react";
import type { MetaArgs } from "react-router";
import { DeckLink } from "../components/deck-link";
import { GameBox } from "../components/game-box";
import { LessonsBox } from "../components/lessons-box";
import { MixedCards } from "../components/mixed-cards";
import { PageHeading } from "../components/page-heading";
import { Streak } from "../components/streak";
import { TextsBox } from "../components/texts-box";
import { FACTS } from "../content-facts";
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

  // The cards for the next tap, once this page works. Not through the router: it
  // reloads this page if a file fails, again and again (D67). Here a failure leaves
  // the page alone; at most the first tap on a deck then reloads it once. Never on a
  // server, and saying so avoids a warning of the build.
  useEffect(() => {
    if (!isReady || import.meta.env.SSR) return;
    import("../components/flashcards").catch(() => {});
  }, [isReady]);

  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <PageHeading>{t("pages.b1.heading")}</PageHeading>
        <Streak />
      </div>
      {/* Its height depends on the progress, so app.css hides it from users with
          saved progress until that is known. Then nothing moves. */}
      <div className={`mt-5 ${isReady ? "" : "until-known"}`}>
        <div className="grid gap-5 sm:grid-cols-2">
          <MixedCards />
          <LessonsBox />
          <TextsBox />
          <GameBox />
        </div>
        <section className="mt-8">
          <h2 className="text-xl font-bold">{t("pages.b1.decks")}</h2>
          {/* Two columns on a phone, but one with large text. */}
          <ul className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-3 sm:grid-cols-[repeat(auto-fill,minmax(11rem,1fr))]">
            {FACTS.decks.map((deck) => (
              <DeckLink key={deck.id} deck={deck} />
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
