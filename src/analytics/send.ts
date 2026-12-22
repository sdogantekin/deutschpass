import type { AnalyticsEvents } from "./events";

// The only file that will know PostHog. It replaces the console call in M4 (D14).
export function send<E extends keyof AnalyticsEvents>(
  event: E,
  properties: AnalyticsEvents[E],
): void {
  console.debug("[analytics]", event, properties);
}
