import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import {
  AccessibilityInfo,
  ScrollView,
  type View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewProps,
} from "react-native";

const ROOM = 16; // around a part that scrolls into view

/** Where to scroll so that as much as possible up to "end" is in view. Null: stay. */
export function offsetForEnd(
  { top, height, end, keptTop }: { top: number; height: number; end: number; keptTop: number },
): number | null {
  const offset = Math.min(end + ROOM - height, keptTop - ROOM);
  return offset > top ? offset : null;
}

function createScroll() {
  const screen: RefObject<ScrollView | null> = { current: null };
  const content: RefObject<View> = { current: null! }; // the type of "innerViewRef" has no null
  let top = 0;
  let height = 0;

  /** Without a movement for those who do not want one. */
  function move(y: number, animated: boolean) {
    if (!animated) return screen.current?.scrollTo({ y, animated });
    void AccessibilityInfo.isReduceMotionEnabled().then((isReduced) =>
      screen.current?.scrollTo({ y, animated: !isReduced }),
    );
  }

  /** The height of now: a bar that has just appeared takes room, but is not reported yet. */
  function withHeight(then: () => void) {
    screen.current?.getNativeScrollRef()?.measure((_x, _y, _width, now) => {
      height = now;
      then();
    });
  }

  /** Never past the end, which an iPhone would do. */
  function scrollTo(y: number, animated: boolean) {
    content.current.measure((_x, _y, _width, contentHeight) => {
      const last = Math.max(contentHeight - height, 0);
      move(Math.min(Math.max(y, 0), last), animated);
    });
  }

  return {
    screen,
    content,
    /** For a new ScrollArea. */
    start: () => void (top = 0),
    onLayout: (event: LayoutChangeEvent) => void (height = event.nativeEvent.layout.height),
    onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) =>
      void (top = event.nativeEvent.contentOffset.y),
    toTop: (animated = true) => move(0, animated),
    /** How far the screen is scrolled now. */
    getTop: () => top,
    /** To the beginning of something new, so without a movement. */
    toStart(part: View | null) {
      part?.measureLayout(content.current, (_x, partTop) => scrollTo(partTop - ROOM, false));
    },
    /** Just far enough to show a part. */
    show(part: View | null) {
      part?.measureLayout(content.current, (_x, partTop, _width, partHeight) => {
        const end = partTop + partHeight + ROOM;
        if (end > top + height) scrollTo(end - height, true);
        else if (partTop < top) scrollTo(partTop - ROOM, true);
      });
    },
    /** Down to the end of a part, but only as long as "kept", which is above, stays in view. */
    showEnd(part: View | null, kept: View | null) {
      withHeight(() =>
        part?.measureLayout(content.current, (_x, partTop, _width, partHeight) => {
          kept?.measureLayout(content.current, (_left, keptTop) => {
            const y = offsetForEnd({ top, height, end: partTop + partHeight, keptTop });
            if (y !== null) scrollTo(y, true);
          });
        }),
      );
    },
  };
}

type Block = "start" | "nearest" | "top" | "stay";

const ScrollContext = createContext<ReturnType<typeof createScroll> | null>(null);

/** Around a screen, so that everything in it can use "useScroll". */
export function ScrollProvider({ children }: { children: ReactNode }) {
  const [scroll] = useState(createScroll);
  return <ScrollContext value={scroll}>{children}</ScrollContext>;
}

export function useScroll() {
  const scroll = useContext(ScrollContext);
  if (!scroll) throw new Error("ScrollProvider is missing");
  return scroll;
}

/** The part of a screen that scrolls. One at a time in a ScrollProvider. */
export function ScrollArea(props: ScrollViewProps) {
  const { screen, content, start, onLayout, onScroll } = useScroll();

  useEffect(() => start(), [start]);

  return (
    <ScrollView
      testID="screen"
      ref={screen}
      innerViewRef={content}
      onLayout={onLayout}
      onScroll={onScroll}
      {...props}
    />
  );
}

/**
 * After an answer, as much of "part" as possible comes into view, but "kept" stays. "id":
 * of the question or card, so that one that comes already answered does not move.
 */
export function useShowSolution(
  isShown: boolean,
  id: string | number,
  part: RefObject<View | null>,
  kept: RefObject<View | null>,
) {
  const { showEnd } = useScroll();
  const openId = useRef<string | number>(null); // the one that had no answer yet

  useEffect(() => {
    if (isShown && openId.current === id) showEnd(part.current, kept.current);
    openId.current = isShown ? null : id;
  }, [isShown, id, part, kept, showEnd]);
}

/**
 * Changes the screen, then scrolls to the new content and moves the focus of the
 * screen reader to it, which reads it out. Like change-and-focus.ts of the site. With
 * "isFocusLater", the focus needs a second call, see Sheet.
 */
export function useChangeAndFocus() {
  const { toStart, toTop, show } = useScroll();
  const [target, setTarget] = useState<{
    ref: RefObject<View | null>;
    block: Block;
    isFocusLater: boolean;
  } | null>(null);

  useEffect(() => {
    const part = target?.ref.current;
    if (!part) return;
    if (target.block === "start") toStart(part);
    if (target.block === "nearest") show(part);
    if (target.block === "top") toTop(false);
    if (!target.isFocusLater) AccessibilityInfo.sendAccessibilityEvent(part, "focus");
  }, [target, toStart, toTop, show]);

  return (
    change: () => void,
    ref: RefObject<View | null>,
    block: Block = "start",
    isFocusLater = false,
  ) => {
    change();
    setTarget({ ref, block, isFocusLater });
  };
}
