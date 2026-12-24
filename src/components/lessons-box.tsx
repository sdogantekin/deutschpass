import { tipProgress } from "../b1/tip-progress";
import { leaveTipExercises } from "../b1/tip-session";
import { useT } from "../i18n";
import { useProgress } from "../progress";
import { ButtonLink } from "./button-link";
import { MainLink } from "./main-link";
import { NextLesson } from "./next-lesson";
import { ProgressBar } from "./progress-bar";

/** The mini lessons on the page Deutsch B1, with the next one to do. */
export function LessonsBox() {
  const t = useT();
  const { number, total, next } = tipProgress(useProgress()?.progress.tips);

  return (
    <section className="rounded-2xl border-2 border-line bg-card p-5 wrap-break-word">
      <h2 className="text-xl font-bold">{t("pages.tips.heading")}</h2>
      {number > 0 ? (
        <>
          <p className="mt-1 text-lg font-bold">
            {t("pages.tips.done", { number, total })}
          </p>
          <ProgressBar value={number} max={total} />
        </>
      ) : (
        <p className="mt-1">{t("pages.tips.subtitle")}</p>
      )}
      {next ? (
        <>
          <NextLesson
            tip={next}
            isFirst={number === 0}
            outlined
            // The lesson comes first, as from the list.
            onClick={leaveTipExercises}
          />
          <div>
            <ButtonLink page="lessons" quiet>
              {t("pages.tip.result.toList")}
            </ButtonLink>
          </div>
        </>
      ) : (
        <MainLink to="lessons" outlined>
          {t("pages.tip.result.toList")}
        </MainLink>
      )}
    </section>
  );
}
