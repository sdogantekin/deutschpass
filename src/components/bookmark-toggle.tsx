import { track } from "../analytics";
import { toggleBookmark } from "../citizenship/actions";
import { useT } from "../i18n";
import { useProgress } from "../progress";

export function BookmarkToggle({ questionId }: { questionId: string }) {
  const t = useT();
  const bookmarks = useProgress()?.progress.bookmarks ?? [];

  function handleChange(added: boolean) {
    toggleBookmark(questionId);
    if (added) track("question_bookmarked", { question_id: questionId });
  }

  return (
    <label
      // The second click of a double click on "Next" can land here. Ignore it.
      // Capture, because onChange of the box would still run otherwise.
      onClickCapture={(event) => {
        if (event.detail < 2) return;
        event.preventDefault();
        event.stopPropagation();
      }}
      className="mt-6 flex min-h-11 w-fit items-center gap-3 font-bold"
    >
      <input
        type="checkbox"
        checked={bookmarks.includes(questionId)}
        onChange={(event) => handleChange(event.target.checked)}
        className="size-6 shrink-0 accent-link"
      />
      {t("question.bookmark")}
    </label>
  );
}
