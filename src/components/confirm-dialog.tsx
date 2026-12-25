import { useId, type ReactNode, type RefObject } from "react";
import { isFirstClick } from "../lib/double-click";

type DialogRef = RefObject<HTMLDialogElement | null>;

/** The heading gets the focus, so that the question is in view with large text too. */
export function openConfirmDialog(ref: DialogRef): void {
  ref.current?.showModal();
  ref.current?.querySelector("h2")?.focus();
}

/**
 * Asks before a final step. The browser keeps the focus inside, closes the
 * dialog with Esc, and then gives the focus back.
 */
export function ConfirmDialog({
  ref,
  heading,
  children,
  backLabel,
  confirmLabel,
  onConfirm,
}: {
  ref: DialogRef;
  heading: string;
  children: ReactNode;
  backLabel: string;
  confirmLabel: string;
  onConfirm: () => void;
}) {
  const id = useId();

  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      aria-describedby={`${id}-text`}
      className="m-auto w-[calc(100%-2rem-env(safe-area-inset-left)-env(safe-area-inset-right))] max-w-md rounded-2xl border-2 border-line bg-page p-5 text-ink backdrop:bg-black/60"
    >
      <h2 id={id} tabIndex={-1} className="text-xl font-bold outline-none">
        {heading}
      </h2>
      <div id={`${id}-text`} className="mt-3 space-y-2">
        {children}
      </div>
      {/* The safe choice comes first. */}
      <div className="mt-5 flex flex-col gap-3">
        <button
          type="button"
          onClick={(event) => isFirstClick(event) && ref.current?.close()}
          className="min-h-12 rounded-xl border-2 border-muted px-4 py-2 font-bold"
        >
          {backLabel}
        </button>
        <button
          type="button"
          onClick={(event) => isFirstClick(event) && onConfirm()}
          className="min-h-12 rounded-xl border-2 border-link px-4 py-2 font-bold text-link"
        >
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
