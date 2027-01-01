/**
 * The widths of the columns of a table. Each one has at least the room for its longest
 * word, and the rest goes to the columns with long texts. If even the words do not fit,
 * the table is wider than "room".
 */
export function columnWidths(
  columns: { word: number; text: number }[], // widths of the longest word and text
  room: number,
): number[] {
  const least = columns.map(({ word }) => Math.ceil(word));
  const wishes = columns.map(({ word, text }) => Math.max(text - word, 1));
  const rest = Math.max(room - sum(least), 0);
  return least.map((width, index) => Math.floor(width + (rest * wishes[index]) / sum(wishes)));
}

const sum = (numbers: number[]) => numbers.reduce((total, number) => total + number, 0);
