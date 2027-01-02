import type { ReactNode, Ref } from "react";
import { useT } from "../i18n";
import { Sign } from "./sign";

/** How many answers of a round were right. */
export function ScoreBox({
  signs,
  praise,
  headingRef,
  children,
}: {
  signs: boolean[]; // for each question
  praise: string;
  headingRef: Ref<HTMLHeadingElement>;
  children?: ReactNode; // above all
}) {
  const t = useT();
  const total = signs.length;
  const number = signs.filter(Boolean).length;

  return (
    <div className="dark-box relative mt-5 rounded-2xl p-5 text-center">
      {children}
      {/* The heading says the same. */}
      <div aria-hidden="true" className="flex flex-wrap justify-center gap-2">
        {signs.map((right, index) => (
          <span
            key={index}
            className={`rounded-full border-2 p-1.5 ${right ? "border-link bg-link text-page" : "border-muted text-muted"}`}
          >
            <Sign isRight={right} />
          </span>
        ))}
      </div>
      <h2 ref={headingRef} tabIndex={-1} className="mt-3 text-3xl font-bold outline-none">
        {t("pages.tip.result.score", { number, total })}
      </h2>
      <p className="mt-1 text-lg">{praise}</p>
    </div>
  );
}
