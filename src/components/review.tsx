import { useRef, useState, type MouseEvent } from "react";
import { useLocation, useNavigate } from "react-router";
import { track } from "../analytics";
import { toggleBookmark } from "../citizenship/actions";
import { activeContentLanguage } from "../citizenship/content-language";
import { selectPractice } from "../citizenship/practice";
import { startPracticeSession } from "../citizenship/practice-session";
import type { Question } from "../citizenship/question";
import { STREAK_TO_LEAVE } from "../citizenship/results";
import { useT } from "../i18n";
import { languageFromPath } from "../i18n/language";
import { changeAndFocus } from "../lib/change-and-focus";
import type { Progress } from "../progress";
import { ButtonLink } from "./button-link";
import { RadioGroup } from "./radio-group";
import { ReviewItem } from "./review-item";
import { SettingsLink } from "./settings-link";

const LISTS = ["wrong", "bookmarked"] as const;
type List = (typeof LISTS)[number];

/** The wrong answers or the bookmarks, and a session with them. */
export function Review({
  catalog,
  progress,
}: {
  catalog: Question[];
  progress: Progress;
}) {
  const t = useT();
  const navigate = useNavigate();
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const heading = useRef<HTMLHeadingElement>(null);
  const started = useRef(false);

  // The same rules as in practice, so that the numbers agree.
  const select = (filter: List, order: "random" | "sequential") =>
    selectPractice(
      catalog,
      progress,
      { scope: "mixed", filter, order },
      Math.random,
    );
  const ids = {
    wrong: select("wrong", "sequential"),
    bookmarked: select("bookmarked", "sequential"),
  };
  const [list, setList] = useState<List>(
    ids.wrong.length === 0 && ids.bookmarked.length > 0
      ? "bookmarked"
      : "wrong",
  );
  const count = ids[list].length;
  const shown = new Set(ids[list]);
  const contentLanguage = activeContentLanguage(
    progress.contentLanguage,
    language,
  );

  function handleStart() {
    // The page stays until the next one is loaded. One start is enough.
    if (started.current) return;
    started.current = true;
    startPracticeSession(select(list, "random"), progress.state);
    track("review_session_started", { type: list, count });
    navigate(`/${language}/test/practice`);
  }

  /** The item disappears, so focus moves to the one that takes its place. */
  function handleRemove(event: MouseEvent, questionId: string) {
    const item = event.currentTarget.closest("li")!;
    const neighbor = item.nextElementSibling ?? item.previousElementSibling;
    changeAndFocus(
      () => toggleBookmark(questionId),
      { current: neighbor?.querySelector("summary") ?? heading.current },
      "nearest",
    );
  }

  return (
    <>
      <p>{t("pages.review.intro")}</p>
      <p className="mt-2">{t(progress.state ? "pages.review.scope" : "pages.review.noState")}</p>
      <SettingsLink />
      <div className="mt-4">
        <RadioGroup
          legend={t("pages.review.choose")}
          options={LISTS.map((value) => ({
            value,
            label: `${t(`pages.review.lists.${value}`)} (${ids[value].length})`,
          }))}
          value={list}
          onChange={setList}
        />
      </div>
      <h2
        ref={heading}
        tabIndex={-1}
        className="mt-8 scroll-mt-4 text-xl font-bold wrap-break-word outline-none"
      >
        {t(`pages.review.lists.${list}`)}
      </h2>
      {list === "wrong" && count > 0 && (
        <p className="mt-2">
          {t("pages.review.rule", { times: STREAK_TO_LEAVE })}
        </p>
      )}
      {/* The number is also in the chosen option, so only screen readers get it here. */}
      <p role="status" className={count > 0 ? "sr-only" : "mt-2"}>
        {count > 0
          ? t("pages.practice.count", { number: count })
          : t(`pages.review.empty.${list}`)}
      </p>
      {count === 0 ? (
        <ButtonLink page="practice">{t("pages.review.toPractice")}</ButtonLink>
      ) : (
        <>
          <button
            type="button"
            onClick={handleStart}
            className="mt-3 min-h-12 rounded-xl border-2 border-link px-6 py-2 font-bold text-link"
          >
            {t(`pages.review.start.${list}`)}
          </button>
          <ul className="mt-6 space-y-3">
            {catalog
              .filter(({ id }) => shown.has(id))
              .map((question) => (
                <ReviewItem
                  // The list too, so that a change of the list closes all items.
                  key={`${list}-${question.id}`}
                  question={question}
                  catalog={catalog}
                  contentLanguage={contentLanguage}
                  onRemove={
                    list === "bookmarked"
                      ? (event) => handleRemove(event, question.id)
                      : undefined
                  }
                />
              ))}
          </ul>
        </>
      )}
    </>
  );
}
