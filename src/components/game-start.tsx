import { useT } from "../i18n";
import { GamePicture } from "./game-picture";
import { PageHeading } from "./page-heading";
import { PagePath } from "./page-path";

/** The first screen of the word game. The picture shows how it works. */
export function GameStart({
  isReady,
  onStart,
}: {
  isReady: boolean; // the choice of words depends on the progress
  onStart: () => void;
}) {
  const t = useT();

  return (
    <>
      <PagePath section="b1" />
      <PageHeading>{t("pages.game.heading")}</PageHeading>
      <div className="dark-box @container mt-5 rounded-2xl p-5 text-center">
        <div className="hidden py-2 @min-[13.125rem]:block">
          <GamePicture />
        </div>
        <p className="mt-3 text-lg text-balance">{t("pages.game.intro")}</p>
        <button
          type="button"
          disabled={!isReady}
          onClick={onStart}
          className="mt-4 min-h-12 w-full cursor-pointer rounded-xl border-2 border-link bg-link px-6 py-2 font-bold text-page sm:w-auto"
        >
          {t("start")}
        </button>
      </div>
    </>
  );
}
