export type Mark = { start: number; end: number };

/** The text without the brackets around the marked words. */
export function withoutBrackets(marked: string): string {
  return marked.replace(/[[\]]/g, "");
}

/**
 * Checks the brackets in a text (D44, D54). The positions of the marks are those in the text
 * without brackets. A text without brackets has no marks and no problems.
 */
export function readMarks(label: string, marked: string): { marks: Mark[]; problems: string[] } {
  if (!/^[^[\]]*(\[[^[\]]*\][^[\]]*)*$/.test(marked)) {
    return { marks: [], problems: [`${label} must have its brackets in pairs, not nested`] };
  }

  // Every second part is a mark.
  const marks: Mark[] = [];
  let position = 0;
  marked.split(/[[\]]/).forEach((part, index) => {
    if (index % 2 === 1) marks.push({ start: position, end: position + part.length });
    position += part.length;
  });

  const plain = withoutBrackets(marked);
  const problems: string[] = [];
  for (const { start, end } of marks) {
    const text = plain.slice(start, end);
    if (text === "" || text !== text.trim()) {
      problems.push(`${label} has the mark "[${text}]", which is empty or has spaces at its edges`);
    } else if (!isWholeWords(plain, start, end)) {
      problems.push(`${label} has the mark "[${text}]", which is only a part of a word`);
    }
  }
  return { marks, problems };
}

export function isWholeWords(sentence: string, start: number, end: number): boolean {
  return !/\p{L}$/u.test(sentence.slice(0, start)) && !/^\p{L}/u.test(sentence.slice(end));
}
