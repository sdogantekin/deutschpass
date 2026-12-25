import { closeFinishedGame } from "../b1/game-session";
import { useT } from "../i18n";
import { GamePicture } from "./game-picture";
import { MainLink } from "./main-link";

/**
 * The word game on the page German B1. On wide screens below both other boxes. The
 * area of the link covers the whole box, and the picture shows only where it fits.
 */
export function GameBox() {
  const t = useT();

  return (
    <section className="@container relative rounded-2xl border-2 border-line bg-card p-5 wrap-break-word sm:col-span-2 sm:grid sm:grid-cols-[1fr_auto] sm:gap-x-6 [&_a]:after:absolute [&_a]:after:inset-0 [&_a]:after:rounded-[0.875rem]">
      <div className="sm:self-end">
        <h2 className="text-xl font-bold">{t("pages.game.heading")}</h2>
        <p className="mt-1">{t("pages.game.short")}</p>
      </div>
      <div className="dark-box mt-4 hidden rounded-xl p-4 @min-[15.2rem]:block sm:col-start-2 sm:row-span-2 sm:row-start-1 sm:mt-0 sm:px-10">
        <GamePicture />
      </div>
      <div>
        <MainLink to="game" outlined onClick={closeFinishedGame}>
          {t("pages.game.play")}
        </MainLink>
      </div>
    </section>
  );
}
