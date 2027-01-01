import { useIsFocused, useNavigation } from "expo-router";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { ReduceMotion } from "react-native-reanimated";
import { isMotionReduced } from "./reduced-motion";
import { isScreenReaderOn } from "./screen-reader";

/** Everything stands at its end at once. A screen reader needs the new content in its place. */
export const isStill = () => isMotionReduced() || isScreenReaderOn();

/** For every movement: Reanimated knows the setting of the phone only from the start of the app. */
export const ALWAYS = { reduceMotion: ReduceMotion.Never };

/** Until the eyes are on what is new. */
export const OPEN_MS = 250;
const MAX_OPENING_MS = 1000; // if the phone says nothing about the end

/**
 * From which side the next content comes: 1 for a later position, -1 for an earlier one, and
 * 0 for the first one, also of another "list".
 */
export function useDirection(position: number, list = ""): number {
  const [last, setLast] = useState({ position, list, direction: 0 });
  if (last.position === position && last.list === list) return last.direction;
  const direction = last.list === list ? Math.sign(position - last.position) : 0;
  setLast({ position, list, direction });
  return direction;
}

// In memory: what has moved once stands still when it is seen again.
const shown = new Set<unknown>();

/** "id": a name, or the object that is shown. Call "markShown" when its movement starts. */
export function useIsNew(id: unknown): boolean {
  const [isNew] = useState(() => !isStill() && !shown.has(id));
  return isNew;
}

export const markShown = (id: unknown): void => void shown.add(id);

/**
 * Calls "play" once, when the screen is in front, and what it returns when the user leaves.
 * With "isOpening", the screen comes with a movement of its own, which ends first.
 */
export function useOnceInFront(play: () => void | (() => void), isOpening = false): void {
  const isFocused = useIsFocused();
  const navigation = useNavigation();
  const isPlayed = useRef(false);
  const start = useEffectEvent(play);

  useEffect(() => {
    if (!isFocused || isPlayed.current) return;
    let stop: void | (() => void);
    function begin() {
      if (isPlayed.current) return;
      isPlayed.current = true;
      stop = start();
    }
    if (!isOpening) {
      begin();
      return () => stop?.();
    }
    // It can be the screen that moves, or the tabs around it.
    const ends: (() => void)[] = [];
    for (let at: typeof navigation | undefined = navigation; at; at = at.getParent()) {
      ends.push(at.addListener("transitionEnd" as never, begin));
    }
    const timeout = setTimeout(begin, MAX_OPENING_MS);
    return () => {
      ends.forEach((end) => end());
      clearTimeout(timeout);
      stop?.();
    };
  }, [isFocused, isOpening, navigation]);
}
