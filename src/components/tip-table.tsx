import { useEffect, useRef, useState } from "react";
import type { Cell, Table } from "../b1/tip";
import type { Language } from "../i18n/language";
import { MarkedText } from "./marked-text";

// The sides of the cells reach the border of the box around the table, so that
// the longest words that D54 allows fit on a screen of 320px. Long words
// are divided on small phones and in tables with many columns.
const CELL = "px-1 py-2 first:pl-4 last:pr-4 sm:px-3 sm:first:pl-5 sm:last:pr-5";

/**
 * A table in the box of a rule. The first column names the row. With very large
 * text it scrolls in its box, also with the keyboard.
 */
export function TipTable({
  table,
  language,
  labelledBy,
}: {
  table: Table;
  language: Language;
  labelledBy: string;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = useState(false);

  useEffect(() => {
    const box = boxRef.current!;
    const observer = new ResizeObserver(() =>
      setScrolls(box.scrollWidth > box.clientWidth),
    );
    observer.observe(box);
    observer.observe(box.firstElementChild!);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={boxRef}
      // A tab stop only if there is something to scroll.
      {...(scrolls && { tabIndex: 0, role: "region", "aria-labelledby": labelledBy })}
      className="overflow-x-auto focus-visible:-outline-offset-4"
    >
      <table
        aria-labelledby={labelledBy}
        className={`w-full text-left text-sm max-[19rem]:wrap-anywhere max-[23.4375rem]:hyphens-auto min-[23.4375rem]:text-base ${table.columns.length > 4 ? "hyphens-auto" : ""}`}
      >
        <thead>
          <tr className="border-b-2 border-line text-sm text-muted">
            {table.columns.map((title, index) =>
              title === "" ? (
                <td key={index} className={CELL} />
              ) : (
                <th key={index} scope="col" lang={langOf(title)} className={CELL}>
                  <CellText cell={title} language={language} />
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {table.rows.map(([name, ...cells], row) => (
            <tr key={row} className="align-top">
              <th scope="row" lang={langOf(name)} className={`${CELL} hyphens-none`}>
                <CellText cell={name} language={language} />
              </th>
              {cells.map((cell, index) => (
                <td key={index} lang={langOf(cell)} className={CELL}>
                  <CellText cell={cell} language={language} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function langOf(cell: Cell): "de" | undefined {
  return typeof cell === "string" ? "de" : undefined;
}

function CellText({ cell, language }: { cell: Cell; language: Language }) {
  return (
    <MarkedText>
      {typeof cell === "string" ? cell : cell[language]}
    </MarkedText>
  );
}
