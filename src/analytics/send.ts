import type { AnalyticsEvents } from "./events";

// The only file that knows PostHog, without its package (D73). Another address also
// needs a change of the Content-Security-Policy in vercel.json.
const ADDRESS = "https://eu.i.posthog.com/i/v0/e/";

// Only in memory, so it ends with the page load and nobody is recognized again.
let visitId: string | undefined;

/** May throw. track() catches that. */
export function send<E extends keyof AnalyticsEvents>(
  event: E,
  properties: AnalyticsEvents[E],
): void {
  const key = import.meta.env.VITE_POSTHOG_KEY;
  if (!key) {
    console.debug("[analytics]", event, properties);
    return;
  }
  if (isRobot()) return;

  visitId ??= crypto.randomUUID();
  fetch(ADDRESS, {
    method: "POST",
    keepalive: true, // also when the page is being closed
    credentials: "omit",
    referrerPolicy: "no-referrer",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      api_key: key,
      event,
      distinct_id: visitId,
      properties: { ...properties, $process_person_profile: false, $geoip_disable: true },
    }),
  }).catch(() => {
    // Without internet, the event is lost. Keeping it would need storage.
  });
}

/** Search engines run the app too, but are not visits. */
function isRobot(): boolean {
  return navigator.webdriver || /bot|crawl|spider/i.test(navigator.userAgent);
}
