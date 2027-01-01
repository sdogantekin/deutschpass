import { AccessibilityInfo } from "react-native";

let isOn = false;

AccessibilityInfo.isScreenReaderEnabled()
  .then((value) => (isOn = value))
  .catch(() => {});
AccessibilityInfo.addEventListener("screenReaderChanged", (value) => (isOn = value));

/** Whether VoiceOver or TalkBack is on. */
export const isScreenReaderOn = () => isOn;
