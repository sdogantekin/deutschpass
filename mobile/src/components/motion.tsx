import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Animated, Easing, type StyleProp, type ViewStyle } from "react-native";
import { isMotionReduced } from "../reduced-motion";

const DURATION_MS = 250;

type Kind = "pop" | "shake" | "turn";

/** From 0 to 1. At 1, everything is as without a movement. */
function transformOf(kind: Kind, time: Animated.Value): Animated.WithAnimatedObject<ViewStyle> {
  switch (kind) {
    case "pop":
      return {
        transform: [{ scale: time.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.18, 1] }) }],
      };
    case "shake":
      return {
        transform: [
          {
            translateX: time.interpolate({
              inputRange: [0, 0.25, 0.5, 0.75, 1],
              outputRange: [0, -3, 3, -3, 0],
            }),
          },
        ],
      };
    case "turn":
      return {
        transform: [
          { perspective: 2000 },
          { rotateY: time.interpolate({ inputRange: [0, 1], outputRange: ["-90deg", "0deg"] }) },
        ],
      };
  }
}

/** Moves its content once, for the eyes only, when "isOn" becomes true. Not with reduced motion. */
export function Motion({
  kind,
  isOn,
  style,
  children,
}: {
  kind: Kind;
  isOn: boolean;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const [time] = useState(() => new Animated.Value(1));
  const wasOn = useRef(isOn);

  useLayoutEffect(() => {
    const starts = isOn && !wasOn.current;
    wasOn.current = isOn;
    if (!starts || isMotionReduced()) return;
    time.setValue(0);
    const animation = Animated.timing(time, {
      toValue: 1,
      duration: DURATION_MS,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [isOn, time]);

  return <Animated.View style={[style, transformOf(kind, time)]}>{children}</Animated.View>;
}
