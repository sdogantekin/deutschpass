import { toggleBookmark } from "../../../src/citizenship/actions";
import { useT } from "../../../src/i18n";
import { useProgress } from "../../../src/progress";
import { CheckBox } from "./check-box";

export function BookmarkToggle({ questionId }: { questionId: string }) {
  const t = useT();

  return (
    <CheckBox
      label={t("question.bookmark")}
      checked={!!useProgress()?.progress.bookmarks.includes(questionId)}
      onPress={() => toggleBookmark(questionId)}
    />
  );
}
