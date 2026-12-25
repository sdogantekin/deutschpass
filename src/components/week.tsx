import { useLocation } from "react-router";
import { isPracticed } from "../b1/daily";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { weekOf } from "../lib/day";
import { useToday } from "../lib/use-today";
import { useProgress } from "../progress";

const SIGNS = {
  done: "border-2 border-correct bg-correct forced-colors:border-[Highlight] forced-colors:bg-[Highlight]",
  today: "border-2 border-link",
  open: "border border-muted",
};

/** The days of this week. A missed day looks like one that is still to come. */
export function Week() {
  const t = useT();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const progress = useProgress()?.progress;
  const today = useToday();

  function name(day: string, weekday: "short" | "long") {
    const format = new Intl.DateTimeFormat(language, { weekday, timeZone: "UTC" });
    return format.format(new Date(day));
  }

  return (
    <ul
      aria-label={t("pages.b1.week.label")}
      // More than one row only with large text.
      className="mt-3 grid max-w-md grid-cols-[repeat(auto-fit,minmax(2rem,1fr))] gap-1 text-center text-sm"
    >
      {progress && today
        ? weekOf(today).map((day) => {
            const isToday = day === today;
            const isDone = isPracticed(progress, day);
            return (
              <li key={day}>
                <span
                  aria-hidden="true"
                  className={isToday ? "font-bold underline underline-offset-4" : "text-muted"}
                >
                  {name(day, "short")}
                </span>
                <span className="sr-only">
                  {[
                    name(day, "long"),
                    ...(isToday ? [t("pages.b1.week.today")] : []),
                    ...(isDone ? [t("pages.b1.week.done")] : []),
                    ...(isToday || isDone ? [] : [t("pages.b1.week.open")]),
                  ].join(", ")}
                </span>
                <DaySign sign={isDone ? "done" : isToday ? "today" : "open"} />
              </li>
            );
          })
        : // The same height until the day is known.
          Array.from({ length: 7 }, (_, index) => (
            <li key={index} aria-hidden="true">
              {"\u00a0"}
              <DaySign sign="open" />
            </li>
          ))}
    </ul>
  );
}

export function DaySign({ sign }: { sign: keyof typeof SIGNS }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`mx-auto mt-1 aspect-square w-full max-w-8 rounded-full ${SIGNS[sign]}`}
    >
      {sign === "done" && (
        <path
          d="m7 12.5 3.5 3.5L17 9"
          className="fill-none stroke-page stroke-3 forced-colors:stroke-[HighlightText]"
        />
      )}
      {sign === "today" && <circle cx="12" cy="12" r="4" className="fill-link" />}
    </svg>
  );
}
