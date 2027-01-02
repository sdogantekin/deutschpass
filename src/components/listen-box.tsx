import { useState, type KeyboardEvent } from "react";
import { secondsOf } from "../b1/texts";
import { useT } from "../i18n";
import { pause, play, rateOf, seek, setSlow, usePlace, useSoundState } from "../lib/audio";
import { formatTime } from "../lib/format-time";
import { SoundError } from "./speaker";

const STEP = 10; // seconds, as the button says
const KEYS: Record<string, number> = {
  ArrowLeft: -STEP,
  ArrowDown: -STEP,
  ArrowRight: STEP,
  ArrowUp: STEP,
};

/** "0:18" */
const shortTime = (seconds: number) => formatTime(seconds).replace(/^0/, "");

/**
 * Plays a text as often as the user wants, and shows where it is, in seconds as the user
 * hears them. "isMain": it is the next thing to do.
 */
export function ListenBox({
  slug,
  isMain = false,
  isSlow,
  onSlow,
  onPlay,
}: {
  slug: string;
  isMain?: boolean;
  isSlow: boolean;
  onSlow: (isSlow: boolean) => void;
  onPlay?: () => void;
}) {
  const t = useT();
  const name = `texts/${slug}`;
  const isPlaying = useSoundState(name) === "playing";
  const length = secondsOf(slug);
  const at = Math.min(usePlace(name), length);
  const isOpen = at > 0 && at < length; // not at the start or the end

  const rate = rateOf(isSlow);
  const whole = Math.round(length / rate);
  const shown = at >= length ? whole : Math.min(Math.floor(at / rate), whole);
  const time = t("voice.time", { at: shown, length: whole });
  // While it plays, a screen reader hears the place only after a change of its own, or when
  // somebody comes to it.
  const [spoken, setSpoken] = useState(time);
  if (!isPlaying && spoken !== time) setSpoken(time);

  function handlePress() {
    if (isPlaying) return pause();
    play(name, isOpen ? at : 0, isSlow);
    onPlay?.();
  }

  function tell(place: number, rate: number) {
    const time = { at: Math.round(place / rate), length: Math.round(length / rate) };
    setSpoken(t("voice.time", time));
  }

  function goTo(next: number) {
    const place = Math.max(0, Math.min(length, next));
    seek(name, place);
    tell(place, rate);
  }

  function handleKey(event: KeyboardEvent) {
    const step = KEYS[event.key];
    if (!step) return;
    event.preventDefault();
    goTo(at + step * rate);
  }

  return (
    <div className="mt-5 rounded-2xl border-2 border-line bg-card p-[min(1.25rem,6vw)]">
      <button
        type="button"
        onClick={handlePress}
        className={`min-h-12 w-full cursor-pointer rounded-xl border-2 border-link px-2 py-2 font-bold ${isMain ? "bg-link text-page" : "text-link"}`}
      >
        {t(`voice.${isPlaying ? "pause" : isOpen ? "resume" : "listen"}`)}
      </button>
      <SoundError name={name} />
      <input
        type="range"
        min={0}
        max={length}
        step="any"
        value={at}
        onChange={(event) => goTo(event.target.valueAsNumber)}
        onKeyDown={handleKey}
        onFocus={() => setSpoken(time)}
        aria-label={t("voice.place")}
        aria-valuetext={spoken}
        className="mt-1 block h-12 w-full cursor-pointer accent-link"
      />
      <p className="tabular-nums">
        <span aria-hidden="true">{`${shortTime(shown)} / ${shortTime(whole)}`}</span>
        <span className="sr-only">{time}</span>
      </p>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4">
        <button
          type="button"
          aria-label={t("voice.backName")}
          onClick={() => goTo(at - STEP * rate)}
          className="min-h-11 cursor-pointer rounded-xl bg-link/10 px-4 font-bold text-link"
        >
          {t("voice.back")}
        </button>
        <label className="flex min-h-11 items-center gap-3 font-bold">
          <input
            type="checkbox"
            checked={isSlow}
            onChange={() => {
              onSlow(!isSlow);
              setSlow(!isSlow);
              tell(at, rateOf(!isSlow));
            }}
            className="size-6 shrink-0 accent-link"
          />
          {t("voice.slower")}
        </label>
      </div>
    </div>
  );
}
