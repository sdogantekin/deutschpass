import { useIsFocused } from "expo-router";
import { useEffect, useState } from "react";
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from "react-native";
import { endCelebration, isWaiting, type Occasion } from "../../../src/lib/celebration";
import { useTheme } from "../theme";

const PIECES = 18;
const DURATION_MS = 1100;
const DELAY_MS = 300; // until the screen is there
const FALL = 128;

/**
 * Confetti for about a second, only once (D65), above the top of the view around it.
 * It waits until the screen is in front. Without motion, it is a still line.
 */
export function Celebration({ occasion }: { occasion: Occasion }) {
  return useIsFocused() && <Confetti occasion={occasion} />;
}

function Confetti({ occasion }: { occasion: Occasion }) {
  const { gold, red, correct } = useTheme();
  const [isOn] = useState(() => isWaiting(occasion));
  const [time] = useState(() => new Animated.Value(0));

  useEffect(() => {
    endCelebration(occasion);
    if (!isOn) return;
    let isGone = false;
    const animation = Animated.timing(time, {
      toValue: 1,
      delay: DELAY_MS,
      duration: DURATION_MS,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    });
    void AccessibilityInfo.isReduceMotionEnabled().then((isReduced) => {
      if (!isReduced && !isGone) animation.start();
    });
    return () => {
      isGone = true;
      animation.stop();
    };
  }, [occasion, isOn, time]);

  if (!isOn) return null;
  return (
    <View aria-hidden pointerEvents="none" testID="confetti" style={styles.line}>
      {Array.from({ length: PIECES }, (_, index) => {
        const turn = (index * 67) % 180; // fixed numbers that look random
        return (
          <Animated.View
            key={index}
            style={[
              styles.piece,
              {
                left: `${((index + 0.5) / PIECES) * 100}%`,
                top: (index * 7) % 5,
                backgroundColor: [gold, red, correct][index % 3],
                opacity: time.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 1, 0] }),
                transform: [
                  { translateY: time.interpolate({ inputRange: [0, 1], outputRange: [0, FALL] }) },
                  {
                    rotate: time.interpolate({
                      inputRange: [0, 1],
                      outputRange: [`${turn}deg`, `${turn + 400}deg`],
                    }),
                  },
                ],
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { position: "absolute", top: -14, left: 0, right: 0, height: 16, zIndex: 1 },
  piece: { position: "absolute", width: 6, height: 10, borderRadius: 2 },
});
