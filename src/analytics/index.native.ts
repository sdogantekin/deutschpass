import type { AnalyticsEvents } from "./events";

/** The app sends nothing (D76). Shared files may still call this. */
export const track: <E extends keyof AnalyticsEvents>(
  event: E,
  properties: AnalyticsEvents[E],
) => void = () => {};
