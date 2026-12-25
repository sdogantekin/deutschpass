# M4-02 code review, round 1

**Verdict: CHANGES_REQUESTED**

Two blocking findings in `scripts/service-worker.js`, both with small fixes. The design is sound.

## Must-fix

1. `blocking`, `removeOldFiles`: two deploys in a row can leave a version that is only half there. Version 2 waits, version 3 is being downloaded, and the user closes the last tab. Version 2 then becomes active and deletes the files that version 3 has already stored. Version 3 goes on, does not notice, and becomes active with holes. Seen in Chromium: 42 of 247 files missing, among them files that every page needs. Without internet, all six pages I tried showed their text, but nothing on them worked. It stays like this until the next deploy. Fix: do not delete while another version is loading: `if (self.registration.installing) return self.clients.claim();`. Version 3 then cleans up itself. I tried this fix with the same steps: 0 files missing, all pages work. Add a test.
2. `blocking`, `answerFile`: if the storage of the browser fails (`caches.open` or `match` throws, for example when the storage is damaged), every script gets an error, although the network works. The page then shows its text, but nothing works, at every visit. The user can only delete the data of the site, and the progress with it. Tried with the worker in Node, not in a browser. Pages are safe, but only while the network answers in time. Fix: in `stored` and `answerFile`, catch errors of the cache and use the network. Add a test.

## Optional

1. `suggestion`, `scripts/build-service-worker.ts`, `OFF`: if deleting the cache fails, the worker does not unregister. It still answers nothing, so the app works. Fix: unregister in `finally`.

## Can a user be stuck?

- **On an old version:** not online. Pages always come from the network first. After 3 seconds, an old but complete version can appear, and the next page load tries again. Without internet, the old copy stays until all tabs are closed, as D69 says.
- **On a broken version:** only through findings 1 and 2. The way out is a new deploy or the off switch. Both arrive, because the browser loads `/sw.js` past the worker and the caches.
- **Saved progress:** the worker never touches it. It was still there after the off switch.

## Tried in Chromium, with three builds and a server that I could slow down and stop

- **First visit, then no internet:** 247 files. All kinds of pages open by address, with a slash or a query, and after a reload. An exam can be started and finished, its result shows, and a picture shows.
- **Update with an open tab:** the old tab goes on with its own files. After a reload, the new page works with the old worker. After closing all tabs, the new version is there, also offline, with no file missing.
- **Deploy during the first download:** the mixed version is refused, and the next page load stores the new one completely.
- **Internet gone during the first download:** in my run, the download was already complete when I stopped the server, so this shows nothing. The unit test covers going on.
- **Slow page:** the stored one after 3.0 seconds. An error 503: the stored one.
- **Off switch from an active worker:** the cache is empty and pages load as usual. Turning it on again works.
- **No reload loops:** with files that always fail, five pages stay calm, and one tap reloads once. Nothing uses `prefetch` or `PrefetchPageLinks` any more.
- **`/?lang=`:** saved language first, then `lang`, then the browser. An unknown `lang` is ignored.
- **`persist()`:** not for new users, once per page load for returning ones, not in Firefox (test).
- **Redirects and error pages:** never stored as a page (tests).
- **In my copy:** lint, build, and 1258 tests (scripts, `lib`, language, root, routes) pass.

Not tried: Safari, a real phone, the installed app, full storage in a browser, the off switch while a version is waiting, Vercel. Preview and the real domain have separate workers and caches, because the addresses differ.

# Round 2

**Verdict: APPROVE**

Both blocking findings and the optional one are solved. No new findings.

## Tried in Chromium, with four builds

- **Two deploys, the case of round 1:** 0 files missing (42 before). Offline, without the HTTP cache, all six pages work.
- **Three deploys:** version 2 waits, version 3 is being downloaded, the tab is closed, version 4 comes. In the end version 4 is complete.
- **Growth:** after the tabs were closed, exactly the 247 files of the newest version are left, in both cases. While versions are on their way, up to 563 files were there. If downloads fail again and again, parts stay until the next version becomes active, which removes them all.
- **Off switch while a version waits, and while one is being downloaded:** the cache is empty, pages load as usual, and saved data stays. Turning it on again stores everything.

## Read in the code and covered by tests, not tried in a browser

- An error of the cache counts as "not found", so the network answers. The new worker becomes active even if removing files fails, and the off worker always unregisters.

In my copy: lint, content check, build, and all 1974 tests pass. Not tried: Safari, a real phone, the installed app, full storage in a browser, Vercel.
