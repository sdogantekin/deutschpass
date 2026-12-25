import { PrefetchPageLinks, useLocation, type MetaArgs } from "react-router";
import { DeckLink } from "../components/deck-link";
import { GameBox } from "../components/game-box";
import { LessonsBox } from "../components/lessons-box";
import { MixedCards } from "../components/mixed-cards";
import { PageHeading } from "../components/page-heading";
import { Streak } from "../components/streak";
import { FACTS } from "../content-facts";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { pageMeta } from "../lib/page-meta";
import { useToday } from "../lib/use-today";
import { useProgress } from "../progress";

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "b1");
}

export default function B1() {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const progress = useProgress();
  const today = useToday();
  const isReady = !!progress && !!today;

  return (
    <>
      {/* The pages for the next tap. One deck is enough, because all share their files.
          Only once this page works, because the links would be in the prerendered HTML
          otherwise (D67). */}
      {isReady &&
        ["mixed", "game", `cards/${FACTS.decks[0].id}`].map((page) => (
          <PrefetchPageLinks key={page} page={`/${language}/b1/${page}`} />
        ))}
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
