import { AccessibilityInfo } from "react-native";

let isReduced = true; // until the phone has answered, right after the start

void AccessibilityInfo.isReduceMotionEnabled().then((value) => (isReduced = value));
AccessibilityInfo.addEventListener("reduceMotionChanged", (value) => (isReduced = value));

/** Whether the user wants no movements. Known at once, when a movement would start. */
export const isMotionReduced = () => isReduced;
