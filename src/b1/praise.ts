/** What a result says: all right, more than half, or less. */
export function praiseOf(number: number, total: number): "all" | "most" | "few" {
  return number === total ? "all" : number > total / 2 ? "most" : "few";
}
