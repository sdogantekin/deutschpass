import type { MetaArgs } from "react-router";
import { DECKS } from "../b1/decks";
import { BackLink } from "../components/back-link";
import { DeckLink } from "../components/deck-link";
import { NewCardLimitChoice } from "../components/new-card-limit-choice";
import { NewCardsLeft } from "../components/new-cards-left";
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
      <section className="mt-8 wrap-break-word">
        <h2 className="text-xl font-bold">{t("pages.cards.choose")}</h2>
        <p className="mt-2 text-muted">{t("pages.cards.stages")}</p>
        <div className="mt-2">
          <NewCardsLeft />
        </div>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {DECKS.map((deck) => (
            <DeckLink key={deck.id} deck={deck} />
          ))}
        </ul>
      </section>
      {/* Below the decks, because it is rarely changed. */}
      <div className="mt-10">
        <NewCardLimitChoice />
      </div>
    </>
  );
}
