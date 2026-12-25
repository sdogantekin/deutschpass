import { useT } from "../i18n";
import { Hearts } from "./hearts";
import { PageHeading } from "./page-heading";
import { PagePath } from "./page-path";

const SAMPLE = ["W", "O", "", "T"]; // "Wort", with one letter to find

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
      <div className="dark-box mt-5 rounded-2xl p-5 text-center">
        <div aria-hidden="true" className="flex flex-col items-center gap-4 py-2">
          <div className="flex gap-1.5 text-2xl font-bold">
            {SAMPLE.map((letter, index) => (
              <span
                key={index}
                className={`grid size-12 place-items-center rounded-md border-2 ${letter ? "border-link bg-link text-page" : "border-ink"}`}
              >
                {letter}
              </span>
            ))}
          </div>
          <Hearts left={5} />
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
