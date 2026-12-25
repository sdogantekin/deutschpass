# M4-05 code review, round 1

**Verdict: APPROVE**, with one check after the upload to the preview and before the launch.

## Check on the preview

1. `suggestion`, must-fix if the check fails, `vercel.json`, `/assets/(.*)`: a missing file must not get the long time. The local server sends `immutable` for a 404 too. I do not know whether Vercel does. With that header, Chromium kept the 404 even after the file was there again, so after a rollback a user could have a page that does not work, for up to a year. The worker loads assets through the same browser cache, so it could not repair this. Check: `curl -sI <preview>/assets/none.js`. If it shows `immutable`, use a short time such as one hour. That costs little, because the worker keeps the files anyway.

## Checked

- **CSP:** no violation on all 113 pages of the build and on a page that does not exist, in Chromium. The worker, the manifest, and a download like the one of the backup work. Another host is blocked. `'unsafe-inline'` for scripts is needed for the inline scripts, as D74 explains. The rest is as strict as the app allows.
- **`vercel.json`:** the patterns are in the form that Vercel documents. No header is set twice for one path, so the order does not matter. `sw.js` has `no-cache`, and pages and pictures keep the default.
- **`use-pending-links.ts`, `menu.tsx`, `app.css`:** on a slow connection, the tapped card gets its tint after 150 ms and the tapped tab looks current at once. Both are right again after loading. `aria-current` stays on the real page until then.
- **`mixed-cards.tsx`, `game-box.tsx`, `routes/test.tsx`:** small and only for this task. I read these, and did not judge the look.
- **`make-icons.ts`:** the tab icon has its own drawing, the rest is unchanged. I did not run it.
- **`backup-box.tsx`:** `try` and `finally` solve my last point of M4-03.
- **In my copy:** lint, content check, build, and all 1974 tests pass.

Not tried: Vercel, Safari, Lighthouse, axe, the copy button with the CSP.
