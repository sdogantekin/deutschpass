import { useT } from "../i18n";
import { useProgress } from "../progress";

/** Says so if progress is not being saved (D21). */
export function StorageNotice() {
  const t = useT();
  const status = useProgress()?.status;

  // The empty element stays, so that screen readers announce a later notice.
  return (
    <div role="status">
      {(status === "unsaved" || status === "newer") && (
        <p className="mb-6 rounded-2xl border-2 border-link bg-card p-4">
          {t(`storageNotice.${status}`)}
        </p>
      )}
    </div>
  );
}
