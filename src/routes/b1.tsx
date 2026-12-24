import type { MetaArgs } from "react-router";
import { DECKS } from "../b1/decks";
import { BackLink } from "../components/back-link";
import { DailyGoal } from "../components/daily-goal";
import { DeckLink } from "../components/deck-link";
import { MarkGerman } from "../components/mark-german";
import { MixedCards } from "../components/mixed-cards";
import { PageHeading } from "../components/page-heading";
import { Streak } from "../components/streak";
import { Week } from "../components/week";
import { useT } from "../i18n";
import { pageMeta } from "../lib/page-meta";

const HAS_DRAFTS = DECKS.some(({ cards }) =>
  cards.some(({ status }) => status === "draft"),
);

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "b1");
}

export default function B1() {
  const t = useT();

  return (
    <>
      <BackLink to="home" />
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <div>
          <PageHeading>
            <MarkGerman>{t("pages.b1.heading")}</MarkGerman>
          </PageHeading>
          <p className="mt-1 text-muted">{t("pages.b1.subtitle")}</p>
        </div>
        <Streak />
      </div>
      <Week />
      <div className="mt-5">
        <MixedCards />
      </div>
      <section className="mt-8">
        <h2 className="text-xl font-bold">{t("pages.b1.decks")}</h2>
        <ul className="mt-3 divide-y-2 divide-line rounded-2xl border-2 border-line bg-card">
          {DECKS.map((deck) => (
            <DeckLink key={deck.id} deck={deck} />
          ))}
        </ul>
      </section>
      <DailyGoal />
      {HAS_DRAFTS && (
        <p className="mt-4 text-sm text-muted">{t("pages.b1.draft")}</p>
      )}
    </>
  );
}
