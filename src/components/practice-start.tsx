import type { Ref } from "react";
import {
  selectPractice,
  type PracticeOptions,
} from "../citizenship/practice";
import type { Question } from "../citizenship/question";
import { useT } from "../i18n";
import type { Progress } from "../progress";
import { RadioGroup } from "./radio-group";
import { SettingsLink } from "./settings-link";
import { StateChoice } from "./state-choice";

const SCOPES = ["mixed", "general", "state"] as const;
const FILTERS = ["all", "unseen", "wrong", "bookmarked"] as const;
const ORDERS = ["random", "sequential"] as const;

export function PracticeStart({
  catalog,
  progress,
  options,
  onOptionsChange,
  headingRef,
  onStart,
}: {
  catalog: Question[];
  progress: Progress;
  options: PracticeOptions;
  onOptionsChange: (options: PracticeOptions) => void;
  headingRef: Ref<HTMLHeadingElement>;
  onStart: () => void;
}) {
  const t = useT();
  const { scope, filter, order } = options;
  // Only the number matters here, so nothing is shuffled.
  const count = selectPractice(
    catalog,
    progress,
    { ...options, order: "sequential" },
    () => 0,
  ).length;

  function emptyText(): string {
    if (scope === "state" && !progress.state) {
      return t("pages.practice.empty.noState");
    }
    // "all" is empty only without a state.
    return t(`pages.practice.empty.${filter === "all" ? "noState" : filter}`);
  }

  return (
    <>
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="scroll-mt-4 text-xl font-bold outline-none"
      >
        {t("pages.practice.choose")}
      </h2>
      <SettingsLink />
      <div className="mt-4 space-y-6">
        <RadioGroup
          legend={t("pages.practice.scope")}
          options={SCOPES.map((value) => ({
            value,
            label: t(`pages.practice.scopes.${value}`),
          }))}
          value={scope}
          onChange={(value) => onOptionsChange({ ...options, scope: value })}
        />
        {scope !== "general" && (
          <div>
            <StateChoice />
            {scope === "mixed" && !progress.state && (
              <p className="mt-2 text-muted">
                {t("pages.practice.onlyGeneral")}
              </p>
            )}
          </div>
        )}
        <RadioGroup
          legend={t("pages.practice.filter")}
          options={FILTERS.map((value) => ({
            value,
            label: t(`pages.practice.filters.${value}`),
          }))}
          value={filter}
          onChange={(value) => onOptionsChange({ ...options, filter: value })}
        />
        <RadioGroup
          legend={t("pages.practice.order")}
          options={ORDERS.map((value) => ({
            value,
            label: t(`pages.practice.orders.${value}`),
          }))}
          value={order}
          onChange={(value) => onOptionsChange({ ...options, order: value })}
        />
      </div>
      {/* Always in view on a phone. See "sticky-bar" in app.css. */}
      <div className="sticky-bar mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line bg-page py-3">
        <div role="status" className="flex-1">
          {count > 0 ? (
            <p>{t("pages.practice.count", { number: count })}</p>
          ) : (
            <p>{emptyText()}</p>
          )}
        </div>
        {count > 0 && (
          <button
            type="button"
            onClick={onStart}
            className="min-h-12 rounded-xl border-2 border-link px-6 font-bold text-link"
          >
            {t("pages.practice.start")}
          </button>
        )}
      </div>
    </>
  );
}
