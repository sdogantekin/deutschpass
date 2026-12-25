import { Hearts } from "./hearts";

const SAMPLE = ["W", "O", "", "T"]; // "Wort", with one letter to find

/** Shows how the word game works. Its colors are for a "dark-box". */
export function GamePicture() {
  return (
    <div aria-hidden="true" className="flex flex-col items-center gap-4">
      <div className="flex gap-1.5 text-2xl font-bold">
        {SAMPLE.map((letter, index) => (
          <span
            key={index}
            className={`grid size-12 place-items-center rounded-md border-2 ${letter ? "border-link bg-link text-page" : "border-ink"}`}
          >
            {letter}
          </span>
        ))}
      </div>
      <Hearts left={5} />
    </div>
  );
}
