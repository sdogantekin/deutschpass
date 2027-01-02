import { useT } from "../i18n";
import { play, silence, useSoundState } from "../lib/audio";
import { hasAudio } from "../lib/audio-files";

/** A loudspeaker, also for the list of texts. */
export const LISTEN =
  "M4 9.5v5h3.5l4.5 4v-13l-4.5 4zM15.5 9.3a4 4 0 0 1 0 5.4M18 6.8a7.5 7.5 0 0 1 0 10.4";
const STOP = "M6.5 6.5h11v11h-11z";

/** Plays the recording of a text on a card, and stops with the next click. */
export function Speaker({
  name,
  text,
}: {
  name: string; // of the recording
  text: string; // with or without [brackets]
}) {
  const t = useT();
  const isPlaying = useSoundState(name) === "playing";
  if (!hasAudio(name)) return null;

  return (
    <button
      type="button"
      // The focus stays on the card, where the space key turns it.
      onMouseDown={(event) => event.preventDefault()}
      onClick={(event) => {
        event.stopPropagation(); // a click on the card turns it
        if (isPlaying) silence();
        else play(name);
      }}
      className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl bg-link/10 text-link"
    >
      <LineIcon path={isPlaying ? STOP : LISTEN} />
      <span className="sr-only">
        {t(isPlaying ? "voice.stop" : "voice.listen")}:{" "}
        <span lang="de">{text.replace(/[[\]]/g, "")}</span>
      </span>
    </button>
  );
}

/** Instead of a recording that could not be loaded. */
export function SoundError({ name }: { name: string }) {
  const t = useT();
  if (useSoundState(name) !== "failed") return null;
  return (
    <p role="alert" className="mt-1 text-sm font-bold text-wrong">
      {t("voice.failed")}
    </p>
  );
}

export function LineIcon({ path }: { path: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-6 shrink-0 fill-none stroke-current stroke-2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}
