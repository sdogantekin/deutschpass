# M5-07l, code review, round 1

Verdict: `CHANGES_REQUESTED`

Uncommitted changes against ba32517, without `cardRecordings`.

## Findings

1. **blocking**, `mobile/src/audio.ts`, `seek()` (Android): after a seek while it plays, the app no longer holds the audio focus. ExoPlayer goes to "buffering" on each seek, so `isPlaying` turns false for a moment, and `expo-audio` then gives the focus back (`onPlaybackStateChange`, `AudioModule.kt` line 365). It asks for the focus again only in `play()` (line 476). So after "10 seconds back", a tap, or a drag, the recording plays on without it: the music of another app comes back on top of the voice, and a call no longer stops the recording. Found in the source of `expo-audio` and the byte code of media3 1.9.0, not tried on a phone. The fake player does not show it.
   Fix: on Android, when the seek is done and `player === mine`, call `mine.play()` again. It asks for the focus and changes nothing else. Add a test for the call, and try it on the phone with music on.
2. suggestion, `mobile/src/audio.ts`, status listener: on Android, nothing in `expo-audio` listens for headphones that are pulled out (no "becoming noisy" in its source), so the recording goes on through the loudspeaker. The comment says that this stops it. Correct the comment, or accept it knowingly.
3. suggestion, same place, `mine.duration - 0.5`: a stop in the last half second is taken for the end. A word is only about 1 second long, so this is half of it. After a call in that moment the button stays on "Stop", and the package can play the rest by itself. A smaller margin for short recordings helps.
4. suggestion, `scripts/make-audio.ts`: the index is written only at the end. After Ctrl+C the finished files have no new entry, so they count as outdated and are made and paid again. Nothing wrong is accepted in the normal case. Writing the index after each file solves it.
5. suggestion, `scripts/make-audio.ts`, `save()`: for a silent sound `ffmpeg` succeeds and `ffprobe` says "N/A" (tried), so the length is saved as `null`. The validator reports it, but the next `npm run audio` does not make it again. Throw before the rename if the length is not a number above 0.

## Checked

- One at a time, and stop: another speaker, next card, leaving the screen, background, leaving while it loads, end, broken file, "Try again". Each path goes through `drop()`, which pauses, removes, and releases the player. An old player that reports late is ignored.
- Pause and going on, speed, and the place on the bar at both speeds: correct by reading and tests.
- Android: the merged manifest of the Dev build has no microphone, audio, or foreground service permission and no audio service. `expo config` gives iOS no microphone text and no background mode.
- No use of `expo-speech` left in the code. The site build has no recording and no index.
- Script: no shell, deck names are checked, token and project are only in the request headers. None of them is in the repo or in the three recordings looked at. A failed call leaves the old file, and the index is written.
- Validator: missing, outdated, without length, without file, belongs to nothing.

Run: 49 mobile tests (3 files), `tsc`, 17 script tests, ESLint on the changed folders, `validate:content`: all pass. `validate:content` failed once at first with 4 outdated words, while `cardRecordings` was being changed. Not run: the full suites, `bundle`, `npm run audio`, a phone, or a simulator. I did not listen to the recordings.

## Round 2

Verdict: `APPROVE`

- Finding 1 is fixed: after a seek on Android `play()` is called again, which takes the focus back. Only if it is still the player, and a player exists only while it plays: a stop, pause, or leaving drops it first, also in the middle of a seek. A test covers the new call. Not tried on a phone: please try "10 seconds back" with music on, and a call after it.
- Finding 2: accepted as it is, and the comment is right now.
- Finding 3 is fixed: a stop near the end is looked at again shortly after, and ends as a pause unless the end was told. Tested both ways.
- Findings 4 and 5 are fixed: the index is written after each file, a silent sound stops before the file gets its name, and an entry without a length is made again. Read only; a real run costs money.
- The comma for "..." is only in the text for the voice, no deck file changed.

Run, all pass: 51 mobile tests (3 files), 18 script tests, `tsc`, ESLint on the changed files, `validate:content`, `npm run audio -- --dry` (0 to make). Not run: full suites, `bundle`, phone, simulator.
