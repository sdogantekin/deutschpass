# M1-11 code review

Verdict: `APPROVE` (round 1)

No blocking findings, four suggestions. Finding 1 needs a decision, and finding 2 is best fixed before M1-12 builds on the module.

## Checked

Run in a copy of the project.

- **Gates:** `lint`, `test` (364 tests), `validate:content` and `build` exit 0.
- **My own breaks:** 22 changes to the code, one at a time. The tests caught 20. The other two are finding 3.
- **Data loss:** damaged data is backed up before it is replaced, and is not replaced if the backup fails. Newer data is never written over. Nothing is written without a successful read. Quick successive updates are safe, because everything is synchronous and each update reads storage first. The one sequence that loses stored progress is finding 1.
- **React:** the snapshot changes only through `store.set`, the server snapshot is `null`, and storage is first read after hydration. Prerendering reads nothing.
- **Simplicity:** no new package, and nothing beyond the decisions except `startedFromStorage`, which the first assumption below needs.

## The two assumptions

1. **First read fails, later reads work: stored progress wins.** Safe. The alternative replaces the whole history with a few changes. What is lost is only what was done while the notice was visible. D21 says that `unsaved` starts from memory "so nothing is lost", so this exception should be written down (finding 4).
2. **Newer data appears while the app is open: the tab starts empty and never writes.** Safe and in line with D21. A running exam disappears from that tab, but it stays in storage, and the reload that the notice asks for brings it back.

## Findings

### 1. `suggestion`: an unsaved tab can overwrite what another tab saved

- **Where:** `src/progress/index.ts`, line 27 (event ignored while `unsaved`) and lines 74 to 80 (memory wins).
- **Scenario (reproduced):** a write fails in tab A, which is now `unsaved`. Storage works again. Tab B submits the exam, which saves the attempt. The next change in tab A writes its old memory: the attempt of tab B is gone, and the submitted exam is running again. It can then be submitted a second time, with a second `exam_completed`.
- **Why not blocking:** the code follows D21, and it needs a failed write plus two active tabs. But D21 accepts a loss only "if both tabs write at the same moment", and here the time between the writes can be long.
- **Fix:** let the architect choose. Either accept it in D21, or remember the raw text of the last successful read or write, and let memory win only if storage still holds that text. Then the unsaved changes of tab A are lost instead, as in assumption 1.

### 2. `suggestion`: an update that changes nothing still gives every component new objects

- **Where:** `src/progress/index.ts`, line 40, `store.set(current)` in `updateProgress`; `src/progress/storage.ts`, lines 28 to 34, `readProgress`.
- **Scenario (reproduced):** each read parses the JSON again, so `progress.exam`, `progress.attempts` and the others are new objects even if storage did not change. An effect that depends on `progress.exam` and calls `updateProgress` with no change ran again each time, until my limit of 20 stopped it. The expiry check in `test-layout.tsx` (D22) is an effect of this kind.
- **Fix:** in `readProgress`, keep the last raw text and its result, and return the same result for the same text. In `updateProgress`, skip `store.set` if progress and status are the same. Otherwise, add a comment that effects must depend on values such as `exam.startedAt`, not on objects.

### 3. `suggestion`: two lines are not covered by the tests

- **`src/progress/index.ts`, line 62, `if (store.get() === null) reloadProgress();` in `subscribe`:** without the condition, all tests pass, but each newly mounted component reads storage again and drops unsaved changes. With full storage, opening another page would lose them. Test: make a write fail, mount a second `useProgress`, and expect the change to be there.
- **`src/progress/index.ts`, line 40, `store.set(current);` in `updateProgress`:** without it, all tests pass, but a no-op update no longer shows what another tab saved. Test: save from "another tab" without an event, call `updateProgress((progress) => progress)`, and expect the new progress on the page.

### 4. `suggestion`: the assumptions are not written down

- **Where:** `TASKS.md`, Notes of M1-11, and D21.
- **Problem:** `FACTORY.md` asks for assumptions in the Notes. The first one is also an exception to the text of D21.
- **Fix:** the orchestrator adds both to the Notes, and the first one to D21.

## Round 2

Verdict: `APPROVE`

The four suggestions of round 1 are applied (the assumptions in D21, but not in the Notes of `TASKS.md`). No blocking findings. Finding 5 should be fixed before the commit: it is a deletion.

### Checked

Run in a copy of the project, taken before files of M1-12 appeared.

- **Gates:** `lint`, `test` (372 tests), `validate:content` and `build` exit 0.
- **Data loss through `updateProgress` and `storage` events:** none found. I ran 10,980 random updates mixed with failing reads, failing writes, damaged data, newer data, and writes of another tab with and without an event. No update dropped what was stored, wrote over newer data, or replaced damaged data without a backup.
- **Stale snapshot or loop:** none. Memory is reused only for exactly the same text, and an update that changes nothing keeps the snapshot.
- **My own breaks:** 18 changes, 16 caught. The other two do not change the behavior.
- **D21 amendment:** matches the code.

### Findings

#### 5. `suggestion`: `reloadProgress` can now lead to data loss, so remove it

- **Where:** `src/progress/index.ts`, lines 54 to 57 and `force` in `sync`.
- **Scenario (reproduced):** progress is loaded, storage is blocked for a moment, and `reloadProgress` runs. Memory becomes empty, but `lastRaw` still holds the old text. When storage works again, the text matches, so the empty memory wins and the next update replaces all stored progress, without a backup. The same happens to data of a newer version.
- **Why not blocking:** only tests call it, so no user can reach it today. In round 1 the function kept the memory in this case, so the risk is new.
- **Fix:** delete the function, the `force` parameter, and its test, and take it out of the interface in D21. The hydration test can fill the store with `updateProgress((progress) => progress)`. If it has to stay, a failed read must keep the memory.

#### 6. `suggestion`: the notice can stay after storage works again

- **Where:** `src/progress/index.ts`, line 83.
- **Scenario (reproduced):** one read fails during an update that changes nothing. Later reads work, but the status stays `unsaved` until the next real change, although nothing is unsaved.
- **Fix:** none needed. It is rare, loses nothing, and the next change corrects it.
