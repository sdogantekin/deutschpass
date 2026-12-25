import { useLocation } from "react-router";
import { isPracticed } from "../b1/daily";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { addDays, weekOf } from "../lib/day";
import type { Progress } from "../progress";
import { ProgressBox } from "./progress-box";
import { DaySign } from "./week";

const WEEKS = 4;

/**
 * This week and the three before, with the rule of the week on the home page (D60).
 * Nothing without a single day.
 */
export function PracticeDays({
  progress,
  today,
}: {
  progress: Progress;
  today: string;
}) {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const days = Array.from({ length: WEEKS }, (_, index) =>
    weekOf(addDays(today, (index + 1 - WEEKS) * 7)),
  ).flat();
  const practiced = days.filter((day) => isPracticed(progress, day));

  if (practiced.length === 0) return null;

  function name(day: string, options: Intl.DateTimeFormatOptions) {
    const format = new Intl.DateTimeFormat(language === "en" ? "en-GB" : language, {
      ...options,
      timeZone: "UTC",
    });
    return format.format(new Date(day));
  }

  return (
    <ProgressBox>
      <h2 className="text-xl font-bold">{t("pages.progress.days")}</h2>
      <p>{t("pages.progress.practiced", { count: practiced.length })}</p>
      <p className="sr-only">
        {t("pages.progress.daysSpoken", {
          days: practiced
            .map((day) => name(day, { day: "numeric", month: "long" }))
            .join(", "),
        })}
      </p>
      {/* With large text, the names must still fit into seven columns. */}
      <div
        aria-hidden="true"
        className="mt-2 grid max-w-xs grid-cols-7 gap-1 text-center text-[min(0.875rem,4.4vw)] text-muted"
      >
        {days.slice(0, 7).map((day) => (
          <span key={day} className="whitespace-nowrap">
            {name(day, { weekday: "short" })}
          </span>
        ))}
        {days.map((day) => (
          <DaySign
            key={day}
            sign={practiced.includes(day) ? "done" : day === today ? "today" : "open"}
          />
        ))}
      </div>
    </ProgressBox>
  );
}
