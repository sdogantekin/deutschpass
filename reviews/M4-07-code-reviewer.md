# M4-07 and settings for the launch, code review, round 1

**Verdict: APPROVE**

No blocking findings. The legal content was not judged. The names of the two variables changed during the review, so I tested again with the new ones.

## Before and after the first production upload

1. **The names in Vercel must be `ANALYTICS_ENABLED` (exactly `true`) and `POSTHOG_KEY`.** With the old names (`VITE_...`), the build passes, but analytics stay off without any message. I tried this.
2. **Check after the upload:** this must print 1 (I tried the same search on a local build):

   ```
   S=https://deutschpass.serkandogantekin.com
   curl -s "$S$(curl -s $S/sw.js | grep -o '/assets/analytics-[^"]*js' | head -1)" | grep -c i.posthog.com
   ```

3. **`noindex`:** `curl -sI https://deutschpass.serkandogantekin.com/tr | grep -i x-robots-tag` must print nothing.

## Checked

- **Build with analytics on, with an invented key:** passes all checks of the build. The app works as before in Chromium: one `visit_started` per page load, no CSP message, no error, also offline. The key and the address of PostHog are only in one script. Without the flag, neither is in the build.
- **`vite.config.ts`:** only variables that start with these two names can get into the site.
- **Domain:** with the rules of `vercel.json` on the local server, `deutschpass.serkandogantekin.com` gets no `noindex`, and the preview address does. `robots.txt` and the sitemap name the real domain. Only the eight pages without content of their own, and the not-found page, have `noindex`.
- **`vercel.json`:** without `deploymentEnabled`, every push to `main` would go public if the repository is ever connected in Vercel. The README says that it is not connected.
- **`legal-section.tsx`, `impressum.tsx`, `datenschutz.tsx`, `mark-german.tsx`:** simple, texts only from the language files, the email address is found correctly. The old placeholder is gone completely.
- **`check-build.ts`:** finds placeholders in the visible text of all pages, not in code.
- **In my copy:** lint, content check, build, and all 2025 tests pass.

All requests were caught in the browser, so nothing went to PostHog. Not tried: Vercel itself, the commands for rollback and promote in the README, the real project of PostHog.
