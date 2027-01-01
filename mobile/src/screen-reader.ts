import { AccessibilityInfo } from "react-native";

let isOn = false;

void AccessibilityInfo.isScreenReaderEnabled().then((value) => (isOn = value));
AccessibilityInfo.addEventListener("screenReaderChanged", (value) => (isOn = value));

/** Whether VoiceOver or TalkBack is on. */
export const isScreenReaderOn = () => isOn;
