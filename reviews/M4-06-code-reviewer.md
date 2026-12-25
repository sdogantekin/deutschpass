# M4-06 code review, round 1

**Verdict: APPROVE**

No blocking findings. Small, simple, and as D73 and the tracking plan describe. No new dependency.

## Optional

1. `suggestion`, `src/analytics/send.ts`: because of `application/json`, the browser asks PostHog for permission with an extra request, nearly before every event. That is slower on a phone, and an event sent while the page closes is lost more easily. `text/plain` would need no extra request. I believe that the package of PostHog does this too, but did not check whether this address accepts it. Try it with the real project.

## Checked

- **Off without the flag:** a normal build has no trace of PostHog, its address, or the console call. With a key but without the flag, the key is not in the build either.
- **Content of a request:** only the event, its properties from the plan, the random id, the key, and the two switches. No page address, query, or referrer. The browser itself adds the origin (only the host), the browser name, and the IP address, which no code can prevent. The privacy page must say this, as D73 notes for the IP address.
- **Nothing stored:** no cookie, and storage has only the language and the scroll positions of the router, which were there before.
- **Errors:** a failed, blocked, or never answered request, and a browser without `randomUUID`, do not reach the app. `isInstalled()` runs outside the `try` of `track()`, but uses only what all supported browsers have.
- **`visit_started`, in Chromium:** once for a lesson, `/`, `/?lang=tr`, an unknown page with a language, a deck, a reload, and a start by the worker without the server. None for `/none`. No second one after a language switch, a tab, and going back. Strict mode: covered by a test.
- **The id:** random, only in memory, new at every page load. The code gives nothing to link two visits. Only PostHog could try, with the IP address and the browser name, so "Discard client IP data" must be on.
- **Robots:** nothing is sent. A robot that does not name itself is counted.
- **CSP:** allows the address, no violation.
- **Key:** not in the project folder and not in the last five commits. `.env*` is ignored.
- **`tests/setup.ts`:** turning `visit_started` off for all other tests is fine, because `visit.test.ts` starts the real app with it.
- **In my copy:** lint, content check, build, and all 2016 tests pass.

Every request was caught inside the browser, and all outside addresses were blocked, so nothing went to PostHog. Not tried: the real project, Safari, an event while the page closes.
