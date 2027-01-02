# M5-02, code review, round 1

**Verdict: APPROVE**

Reviewed: commit 8b2cf55 and the uncommitted files, against D76. All checks ran in copies outside the repository.

## Must fix (blocking)

None.

## Suggestions

1. **`mobile/tests/on-visibility-change.test.ts:7`**: the fake ignores the name of the event. I changed `"change"` to `"memoryWarning"` in `on-visibility-change.native.ts` and all tests still passed. The exam time and the day would then no longer update on return. Fix: also expect `AppState.addEventListener` to have been called with `"change"`.
2. **`mobile/tests/storage.test.ts`**: the order of the two writes is not tested. With the progress written before the backup, all tests pass, but if the second write fails, the damaged data is lost. The code is right today. Fix: let the fake fail for one key, and expect the old progress to be still there. At the latest in M5-03.
3. **`mobile/src/components/tab-button.tsx:13`**: with the line under every tab, all tests pass. The line is the only mark besides the color. A small test, or a look at it in M5-08.
4. **`mobile/.npmrc`**: add a comment with the reason. Without the setting, npm also installs `react-dom` 19.3.1, `react-native-reanimated`, `react-native-worklets`, and a second version of `metro`. The price: npm no longer stops when versions do not fit together, so run `npx expo-doctor` after each update.
5. **`mobile/.gitignore`**: before the first store build, add `*.jks`, `*.p8`, `*.p12`, `*.mobileprovision`, `credentials.json`, and the key file for Google Play. No such file exists now.

## Checked

- **Site, build of 76082e3 against now:** the CSS is identical. All 115 HTML files are the same apart from scripts, preload links, and hashes. One small script more (`on-visibility-change`), and about 1 KB more text, as planned in D76.
- **Gates of the site:** lint, content check, and build pass. In the first test run, `word-game.test.tsx` ran into its limit of 120 seconds while two builds and the app gates ran beside it. Alone, all 2030 tests pass. No site test was changed.
- **Gates of the app:** `npm ci` and the four commands pass without the `node_modules` of the site, as in CI. `expo-doctor`: 21 of 21.
- **One React:** only 19.2.3 is in the iOS bundle. With the `node_modules` of the site beside it, the bundle is byte for byte the same.
- **`tsconfigPaths: false`** is needed: with `true`, Metro takes `@types/react` for `react` and the bundle fails.
- **Storage:** a failed read gives `undefined`, never `null`, so nothing is written over. The rules for damaged, newer, and unsaved data stay in the shared `index.ts`. `setItemSync` of the installed package writes directly.
- **Language, facts, colors:** the tests fail when I break the code.
- **Roles:** the language switcher is a radio group with checked state. Tabs are `tab` on Android and `button` on iOS, both with selected state; this comes from Expo Router.
- **Vercel:** `mobile` is in `.vercelignore`.
- **Rabbit Hole:** no ids, keys, or services copied. `eas.json` has only general settings.
- **Texts:** all from the language files, no em dashes in the new part `app`.

## Not checked

The app on a simulator or a phone, above all Android: start, restart with a saved language, 200% text, and a WebP picture in a release build. The bundle only proves that all files are found. The task needs "runs on both systems", so the developer's proof for Android must be in `TASKS.md` before DONE.
