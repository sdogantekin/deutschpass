import { useEffect, useRef, useState, type Ref } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { RATINGS, type Card, type Rating } from "../../../src/b1/card";
import { useT } from "../../../src/i18n";
import { limitOf, ratingOf, resisted, sideOf } from "../card-drag";
import { vibrate } from "../haptics";
import { isScreenReaderOn } from "../screen-reader";
import { useScroll } from "../scroll";
import { tint, useTheme } from "../theme";
import { FlashcardSide } from "./flashcard-view";
import { MarkIcon } from "./mark-icon";
import { WholeWords } from "./text";

const TURN_MS = 300;
const LEAVE_MS = 260;
const MIN_LEAVE_MS = 140;
const FORWARD_MS = 220;
const HINT_WAY = 12;
const TILT = 6; // degrees, for a drag over the whole screen
const SLOP = 10; // a finger that moves less has not moved
const EDGE = 32; // from the edge of the screen: the back gesture of the phone
const MARGIN = 16; // of the screen
const HEADER = 56;
const SIGN_TOP = 4; // just above the word
const PEEK = 8; // what is seen of the card below
const SMALLER = 0.05;

/** Here, and not by Reanimated, which knows the setting only from the start of the app. */
const ALWAYS = { reduceMotion: ReduceMotion.Never };

export type Leaving = {
  position: number;
  rating: Rating;
  top: number; // where it stays, although the screen scrolls back to the top
};

/**
 * A card that turns with a tap and follows the finger (D77). It is the same one from
 * "below" the others over "top", where it can be used, until it is "away". With "isStill",
 * only the content changes, and a drag moves the card without a tilt.
 */
export function MovingCard({
  card,
  deckTitle,
  isRepeat,
  position,
  place,
  leaving,
  flipped,
  isBlank,
  isStill,
  onFlip,
  onRate,
  onGone,
  cardRef,
  headingRef,
  backRef,
}: {
  card: Card;
  deckTitle: string | undefined;
  isRepeat: boolean;
  position: number;
  place: "below" | "top" | "away";
  leaving: Leaving | undefined; // it has counted
  flipped: boolean;
  isBlank: boolean; // no word yet, so that it is not seen behind a card that turns
  isStill: boolean;
  onFlip: () => void; // only extras: the buttons below do the same
  onRate: (rating: Rating) => void;
  onGone: () => void;
  cardRef: Ref<View> | undefined;
  headingRef: Ref<View> | undefined;
  backRef: Ref<View> | undefined;
}) {
  const { width } = useWindowDimensions();
  const { card: ground, line } = useTheme();
  const { toTop } = useScroll();
  const safeTop = useSafeAreaInsets().top;
  const [isTurnedBack, setTurnedBack] = useState(false);
  const [height, setHeight] = useState<number>();
  const [frontHeight, setFrontHeight] = useState<number>();
  const showsBack = flipped && !isTurnedBack;
  const isInUse = place === "top" && !leaving;

  const x = useSharedValue(0);
  const startX = useSharedValue(0);
  const isPast = useSharedValue(false); // the limit
  const flies = useSharedValue<Rating | null>(null);
  const turn = useSharedValue(showsBack ? 1 : 0); // 1: the back is in front
  const isTurning = useSharedValue(false); // to the back
  const depth = useSharedValue(place === "below" ? 1 : 0);
  const cover = useSharedValue(isBlank ? 1 : 0);
  const signTop = useSharedValue(SIGN_TOP);

  const wasFlipped = useRef(flipped);
  useEffect(() => {
    turn.set(
      isStill
        ? Number(showsBack)
        : withTiming(
            Number(showsBack),
            { ...ALWAYS, duration: TURN_MS, easing: Easing.inOut(Easing.quad) },
            (isFinished) => {
              if (isFinished) isTurning.set(false); // else another turn is on
            },
          ),
    );
  }, [showsBack, isStill, turn, isTurning]);

  // Once in a session, the card shows that it can be moved.
  useEffect(() => {
    const isFirstTurn = position === 0 && flipped && !wasFlipped.current;
    wasFlipped.current = flipped;
    if (!isFirstTurn || isStill) return;
    const slowly = { ...ALWAYS, duration: 260, easing: Easing.inOut(Easing.quad) };
    x.set(
      withDelay(
        TURN_MS + 150,
        withSequence(withTiming(HINT_WAY, slowly), withTiming(0, slowly)),
        ReduceMotion.Never,
      ),
    );
  }, [position, flipped, isStill, x]);

  useEffect(() => {
    if (place === "below") return;
    depth.set(isStill ? 0 : withTiming(0, { ...ALWAYS, duration: FORWARD_MS }));
  }, [place, isStill, depth]);

  useEffect(() => {
    if (isBlank) return;
    const uncovered = withTiming(0, { ...ALWAYS, duration: 150 });
    cover.set(place === "below" ? withDelay(TURN_MS, uncovered, ReduceMotion.Never) : uncovered);
  }, [isBlank, place, cover]);

  /** Out of the screen, as fast as the finger threw it. */
  function fly(rating: Rating, speed: number) {
    "worklet";
    flies.set(rating);
    const end = sideOf(rating) * width * 1.2;
    // With this easing, a movement starts at twice its mean speed.
    const duration = speed === 0 ? LEAVE_MS : (2000 * Math.abs(end - x.get())) / Math.abs(speed);
    x.set(
      withTiming(
        end,
        {
          ...ALWAYS,
          duration: Math.max(MIN_LEAVE_MS, Math.min(LEAVE_MS, duration)),
          easing: Easing.out(Easing.quad),
        },
        (isFinished) => {
          if (isFinished) scheduleOnRN(onGone);
        },
      ),
    );
  }

  // After a drag it already flies. After a button, or if a button was faster, it starts here.
  const counted = leaving?.rating;
  useEffect(() => {
    if (counted && flies.get() !== counted) fly(counted, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when it has counted
  }, [counted]);

  const tick = () => void vibrate("tick");

  function handleTap() {
    if (!flipped) return onFlip();
    if (isScreenReaderOn()) return; // it reads the back, which would go away
    void vibrate("light");
    setTurnedBack(!isTurnedBack);
    if (!isTurnedBack) toTop();
  }

  const drag = Gesture.Pan()
    .enabled(isInUse)
    .withTestId(`drag ${position}`)
    .activeOffsetX([-SLOP, SLOP])
    .failOffsetY([-SLOP, SLOP]) // then the screen scrolls
    .maxPointers(1)
    .hitSlop({ left: MARGIN - EDGE, right: MARGIN - EDGE })
    .onStart((event) => {
      if (flies.get()) return; // a second swipe, before React has drawn the first one
      cancelAnimation(x);
      startX.set(x.get() - Math.sign(event.translationX) * SLOP); // no jump at the start
      isPast.set(false);
      // In view, also if the top of a long card is not.
      const cardTop = event.absoluteY - event.y;
      signTop.set(Math.max(SIGN_TOP, safeTop + HEADER + SIGN_TOP - cardTop));
    })
    .onUpdate((event) => {
      if (flies.get()) return;
      const way = startX.get() + event.translationX;
      x.set(flipped ? way : resisted(way));
      const isPastNow = flipped && Math.abs(way) >= limitOf(width);
      if (isPastNow && !isPast.get()) scheduleOnRN(tick);
      isPast.set(isPastNow);
    })
    .onEnd((event, isDone) => {
      if (flies.get()) return;
      const rating = isDone && flipped ? ratingOf(x.get(), event.velocityX, width) : null;
      if (rating) {
        if (!isStill) fly(rating, event.velocityX);
        scheduleOnRN(onRate, rating);
      } else {
        const spring = { ...ALWAYS, stiffness: 300, damping: 30, mass: 1 };
        x.set(isStill ? 0 : withSpring(0, { ...spring, velocity: flipped ? event.velocityX : 0 }));
      }
    });

  const tap = Gesture.Tap()
    .enabled(isInUse)
    .withTestId(`tap ${position}`)
    .maxDistance(SLOP)
    .onEnd((_event, isDone) => {
      // The second tap of a double tap would turn it straight back.
      if (!isDone || isTurning.get()) return;
      if (!isStill) isTurning.set(!showsBack);
      scheduleOnRN(handleTap);
    });

  const moved = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.get() },
      { translateY: depth.get() * PEEK },
      { rotate: `${isStill ? 0 : (x.get() / width) * TILT}deg` },
      { scale: 1 - depth.get() * SMALLER },
    ],
  }));
  // Each side is there for its half of the turn.
  const front = useAnimatedStyle(() => ({
    opacity: turn.get() < 0.5 ? 1 : 0,
    transform: [{ perspective: 1400 }, { rotateY: `${turn.get() * 180}deg` }],
  }));
  const back = useAnimatedStyle(() => ({
    opacity: turn.get() < 0.5 ? 0 : 1,
    transform: [{ perspective: 1400 }, { rotateY: `${(turn.get() - 1) * 180}deg` }],
  }));
  const covered = useAnimatedStyle(() => ({ opacity: cover.get() }));
  const side = { card, deckTitle, isRepeat };

  return (
    <GestureDetector gesture={Gesture.Race(drag, tap)}>
      <View
        ref={cardRef}
        collapsable={false}
        aria-hidden={place !== "top"}
        pointerEvents={isInUse ? "auto" : "none"}
        onLayout={({ nativeEvent: { layout } }) => {
          if (place === "away") return;
          setHeight(layout.height);
          if (!flipped) setFrontHeight(layout.height);
        }}
        style={[
          { zIndex: -position },
          place === "top" && styles.fill,
          place === "below" && StyleSheet.absoluteFill,
          place === "away" && [styles.away, { top: leaving?.top, height }],
        ]}
      >
        <Animated.View
          testID={`card ${position}`}
          style={[styles.moved, place === "below" && styles.below, moved]}
        >
          <Animated.View
            aria-hidden={showsBack}
            pointerEvents={showsBack ? "none" : "auto"}
            style={[
              flipped ? [styles.frontBehind, { minHeight: frontHeight ?? "100%" }] : styles.fill,
              isStill ? showsBack && styles.hidden : front,
            ]}
          >
            <FlashcardSide {...side} ref={headingRef} />
          </Animated.View>
          {flipped && (
            <Animated.View
              aria-hidden={!showsBack}
              pointerEvents={showsBack ? "auto" : "none"}
              style={[styles.fill, isStill ? !showsBack && styles.hidden : back]}
            >
              <FlashcardSide {...side} ref={backRef} isBack />
            </Animated.View>
          )}
          {!flipped && !isStill && (
            <Animated.View
              pointerEvents="none"
              style={[styles.cover, { backgroundColor: ground, borderColor: line }, covered]}
            />
          )}
          {/* Else the edge that is seen could cut through a word of a long card. */}
          {place === "below" && (
            <View style={[styles.foot, { backgroundColor: ground, borderColor: line }]} />
          )}
          {flipped &&
            RATINGS.map((rating) => (
              <AnswerSign key={rating} rating={rating} x={x} top={signTop} limit={limitOf(width)} />
            ))}
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

/**
 * What the card will count as, larger the further it is dragged, and with a full ground once
 * that is far enough. Only for the eyes.
 */
function AnswerSign({
  rating,
  x,
  top,
  limit,
}: {
  rating: Rating;
  x: SharedValue<number>;
  top: SharedValue<number>;
  limit: number;
}) {
  const { card } = useTheme();
  const isYes = rating === "good";
  const shown = useAnimatedStyle(() => {
    const way = x.get() * sideOf(rating);
    return {
      top: top.get(),
      opacity: interpolate(way, [HINT_WAY, 2.5 * HINT_WAY], [0, 1], "clamp"),
      transform: [{ scale: interpolate(way, [HINT_WAY, limit], [0.7, 1.1], "clamp") }],
    };
  });
  const full = useAnimatedStyle(() => ({ opacity: x.get() * sideOf(rating) >= limit ? 1 : 0 }));

  return (
    <Animated.View
      aria-hidden
      pointerEvents="none"
      testID={`sign ${rating}`}
      // On the side that stays on the screen the longest.
      style={[styles.sign, isYes ? styles.left : styles.right, { backgroundColor: card }, shown]}
    >
      <SignBox rating={rating} />
      <Animated.View testID={`full sign ${rating}`} style={[StyleSheet.absoluteFill, full]}>
        <SignBox rating={rating} isFull />
      </Animated.View>
    </Animated.View>
  );
}

function SignBox({ rating, isFull = false }: { rating: Rating; isFull?: boolean }) {
  const t = useT();
  const { correct, wrong, card } = useTheme();
  const isYes = rating === "good";
  const ground = isYes ? correct : wrong;
  const color = isFull ? card : ground;

  return (
    <View
      style={[
        styles.signBox,
        { borderColor: ground, backgroundColor: isFull ? ground : tint(ground) },
      ]}
    >
      <MarkIcon isWrong={!isYes} color={color} />
      <WholeWords inset={120} isLarge maxScale={1.6} style={[styles.signText, { color }]}>
        {t(`pages.deck.ratings.${rating}`)}
      </WholeWords>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flexGrow: 1 },
  away: { position: "absolute", left: 0, right: 0 },
  moved: { flexGrow: 1, transformOrigin: "center bottom" },
  below: { height: "100%", overflow: "hidden", borderRadius: 16 },
  cover: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    borderWidth: 2,
    borderRadius: 16,
  },
  foot: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 16,
    borderWidth: 2,
    borderTopWidth: 0,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  frontBehind: { position: "absolute", top: 0, left: 0, right: 0 },
  hidden: { opacity: 0 },
  sign: { position: "absolute", borderRadius: 12 },
  left: { left: 16, transformOrigin: "left top" },
  right: { right: 16, transformOrigin: "right top" },
  signBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 3,
    borderRadius: 12,
  },
  signText: { fontSize: 20, lineHeight: 28, fontWeight: "700" },
});
