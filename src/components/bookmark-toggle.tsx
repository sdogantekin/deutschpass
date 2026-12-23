import { track } from "../analytics";
import { toggleBookmark } from "../citizenship/actions";
import { useT } from "../i18n";
import { useProgress } from "../progress";
import { Toggle } from "./toggle";

export function BookmarkToggle({ questionId }: { questionId: string }) {
  const t = useT();
  const bookmarks = useProgress()?.progress.bookmarks ?? [];

  function handleChange(added: boolean) {
    toggleBookmark(questionId);
    if (added) track("question_bookmarked", { question_id: questionId });
  }

  return (
    <Toggle
      label={t("question.bookmark")}
      checked={bookmarks.includes(questionId)}
      onChange={handleChange}
    />
  );
}
