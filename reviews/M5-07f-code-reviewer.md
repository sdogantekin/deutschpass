# M5-07f code review

Commit: `a896087`, read from git. Verdict: **APPROVE**. No blocking finding.

## Suggestion

`mobile/package.json`, `android`: after `npm run android:dev`, the folder `mobile/android` belongs to the Dev app. `npm run android` uses an existing folder as it is, so it then builds "Deutschpass Dev" again, while Metro runs with the config of the real app. Found by reading, not tried. One sentence in the README is enough: after `android:dev`, delete `mobile/android` before `npm run android`.

## Checked, no finding

- **Without `APP_VARIANT`:** the output of `expo config` is the same before and after the commit, for the types `public`, `prebuild` and `introspect`. With `dev`, only name, scheme and both ids change.
- **Expo builds:** the variable is not in `eas.json`, in no `.env` file of the repo, and not in the shell profiles of this Mac. The script sets it only for itself. Variables saved on expo.dev cannot be seen from the repo.
- **`mobile/android`:** ignored by `mobile/.gitignore`, and no file of it is in git. There is no `.easignore`, so the upload follows the same rules.
- **Secrets:** none. Paths and ids only.
- **Script:** stops at the first fault, quotes its paths, passes further options on, and keeps a `JAVA_HOME` or `ANDROID_HOME` that is already set. `--no-clean` exists in this version of Expo.
- **`GRADLE_OPTS`:** tried with the real `gradlew` and a fake `java`. The memory settings arrive as one argument, as meant.
- **Package id:** `store-page.ts` keeps the id of the real app, which is right, since the Dev app is in no store. `reminder.ts` takes the id from the config, so the Dev app opens its own settings.
- **README:** fits what the script does.

## Limits

No Gradle build, no EAS build, no phone. App tests, tsc and lint not run, because the working tree belongs to M5-07g now.
