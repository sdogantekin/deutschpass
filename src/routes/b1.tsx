import type { MetaArgs } from "react-router";
import { streakOn } from "../b1/daily";
import { DECKS } from "../b1/decks";
import { BackLink } from "../components/back-link";
import { DailyGoal } from "../components/daily-goal";
import { DeckLink } from "../components/deck-link";
import { MarkGerman } from "../components/mark-german";
import { MixedCards } from "../components/mixed-cards";
import { PageHeading } from "../components/page-heading";
import { Week } from "../components/week";
import { useT } from "../i18n";
import { pageMeta } from "../lib/page-meta";
import { useToday } from "../lib/use-today";
import { useProgress } from "../progress";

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

function Streak() {
  const t = useT();
  const cardDay = useProgress()?.progress.cardDay ?? null;
  const today = useToday();
  const days = today ? streakOn(cardDay, today) : 0;
  if (days === 0) return null;

  return (
    <p className="flex items-center gap-1.5 text-lg font-bold">
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 fill-red">
        <path d="M13 2c1 4 6 6.5 6 12a7 7 0 0 1-14 0c0-3 1.5-5 3-6.5 0 2 .7 3 2 3.5C9.5 7.5 11 4.5 13 2Z" />
      </svg>
      <span aria-hidden="true">{t("pages.b1.streak", { count: days })}</span>
      <span className="sr-only">{t("streak", { count: days })}</span>
    </p>
  );
}
