import { createElement, useEffect, type ReactNode } from "react";
import { Platform, type ModalProps } from "react-native";

export const CLOSING_MS = 300;

/** Like the one of React Native: only an iPhone says when a closed modal is gone. */
export default function Modal({
  visible = true,
  onDismiss,
  ...props
}: ModalProps & { children?: ReactNode }) {
  useEffect(() => {
    if (visible || Platform.OS !== "ios") return;
    const timeout = setTimeout(() => onDismiss?.(), CLOSING_MS);
    return () => clearTimeout(timeout);
  }, [visible, onDismiss]);

  return visible && createElement("Modal", props);
}
