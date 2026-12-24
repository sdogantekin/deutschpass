import { useEffect, useState, type MouseEvent } from "react";
import { useT } from "../i18n";
import { isFirstClick } from "../lib/double-click";

const SHOW_COPIED_MS = 3000;

/**
 * Copies the German text of the element with `textId`. If the browser does not
 * allow that, the text gets selected instead. Its parent is a wrapping flex box,
 * because the message for that case needs a row of its own.
 */
export function CopyButton({
  textId,
  text,
  onCopied,
}: {
  textId: string;
  text: string;
  onCopied: () => void;
}) {
  const t = useT();
  const [result, setResult] = useState<"copied" | "copyFailed" | null>(null);
  const copied = result === "copied";

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setResult(null), SHOW_COPIED_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy(event: MouseEvent) {
    if (!isFirstClick(event)) return;
    setResult(null); // so that a second copy is shown and announced again
    try {
      // Missing without HTTPS.
      await navigator.clipboard.writeText(text);
    } catch {
      const element = document.getElementById(textId);
      if (element) getSelection()?.selectAllChildren(element);
      setResult("copyFailed");
      return;
    }
    setResult("copied");
    onCopied();
  }

  return (
    <>
      <button
        type="button"
        aria-describedby={textId}
        onClick={copy}
        className={`flex min-h-14 min-w-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl text-sm hover:bg-link/5 ${copied ? "font-bold text-correct" : "text-link"}`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          className="size-5 fill-none stroke-current stroke-2"
          strokeLinejoin="round"
        >
          <path d={copied ? "M3 11l5 5 9-12" : "M7 7h10v10H7zM4 13H3V3h10v1"} />
        </svg>
        {t(copied ? "pages.tip.copied" : "pages.tip.copy")}
      </button>
      {/* The button already shows that it worked. */}
      <p
        role="status"
        className={result === "copyFailed" ? "basis-full pt-2 pr-3" : "sr-only"}
      >
        {result && t(`pages.tip.${result}`)}
      </p>
    </>
  );
}
