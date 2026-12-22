import type { AnalyticsEvents } from "./events";
import { send } from "./send";

/** Call this only in event handlers and effects, never while rendering. */
export function track<E extends keyof AnalyticsEvents>(
  event: E,
  properties: AnalyticsEvents[E],
): void {
  if (import.meta.env.VITE_ANALYTICS_ENABLED !== "true") return;
  try {
    send(event, properties);
  } catch {
    // Analytics failures must not break the app.
  }
}
