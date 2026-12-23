import type { MetaArgs } from "react-router";
import { DECKS } from "../b1/decks";
import { BackLink } from "../components/back-link";
import { DailyGoal } from "../components/daily-goal";
import { DeckLink } from "../components/deck-link";
import { MixedCards } from "../components/mixed-cards";
import { PageHeading } from "../components/page-heading";
import { useT } from "../i18n";
import { pageMeta } from "../lib/page-meta";

const HAS_DRAFTS = DECKS.some(({ cards }) =>
  cards.some(({ status }) => status === "draft"),
);

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "cards");
}

export default function B1Cards() {
  const t = useT();

  return (
    <>
      <BackLink to="b1" />
      <PageHeading>{t("pages.cards.heading")}</PageHeading>
      <p className="mt-3 text-lg text-muted">{t("pages.cards.intro")}</p>
      {HAS_DRAFTS && (
        <p className="mt-2 text-sm text-muted">{t("pages.cards.draft")}</p>
      )}
      <div className="mt-5">
        <MixedCards />
      </div>
      <div className="mt-6 wrap-break-word">
        <DailyGoal />
      </div>
      <section className="mt-8 wrap-break-word">
        <h2 className="text-xl font-bold">{t("pages.cards.choose")}</h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {DECKS.map((deck) => (
            <DeckLink key={deck.id} deck={deck} />
          ))}
        </ul>
      </section>
    </>
  );
}
