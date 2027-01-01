import {
  createContext,
  useContext,
  useEffect,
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

function createScroll() {
  const screen: RefObject<ScrollView | null> = { current: null };
  const content: RefObject<View> = { current: null! }; // the type of "innerViewRef" has no null
  let top = 0;
  let height = 0;

  /** Never past the end, which an iPhone would do. */
  function scrollTo(y: number, animated: boolean) {
    content.current.measure((_x, _y, _width, contentHeight) => {
      const last = Math.max(contentHeight - height, 0);
      screen.current?.scrollTo({ y: Math.min(Math.max(y, 0), last), animated });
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
    toTop: () => screen.current?.scrollTo({ y: 0 }),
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
  };
}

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
      ref={screen}
      innerViewRef={content}
      onLayout={onLayout}
      onScroll={onScroll}
      {...props}
    />
  );
}

/**
 * Changes the screen, then scrolls to the new content and moves the focus of the
 * screen reader to it, which reads it out. Like change-and-focus.ts of the site.
 */
export function useChangeAndFocus() {
  const { toStart, show } = useScroll();
  const [target, setTarget] = useState<{
    ref: RefObject<View | null>;
    block: "start" | "nearest";
  } | null>(null);

  useEffect(() => {
    const part = target?.ref.current;
    if (!part) return;
    if (target.block === "start") toStart(part);
    else show(part);
    AccessibilityInfo.sendAccessibilityEvent(part, "focus");
  }, [target, toStart, show]);

  return (
    change: () => void,
    ref: RefObject<View | null>,
    block: "start" | "nearest" = "start",
  ) => {
    change();
    setTarget({ ref, block });
  };
}
