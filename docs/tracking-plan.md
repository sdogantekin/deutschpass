# Tracking plan

Single source of truth for analytics events. Maintained by `product-analyst`. Implemented by `frontend-dev` through the `track()` wrapper only.

Tool: PostHog (EU cloud), cookieless and anonymous. See `requirements.md` section 14.

## Rules
- Event names: `snake_case`, object first, past-tense action.
- No personal data in properties. No names, emails, free text, or user ids.
- Content ids (question id, deck id, tip slug) are allowed.
- Every event must answer a question or support a decision.
- Status values: `planned`, `implemented` (built and tested, but analytics are off), `verified` (seen in the PostHog project), `retired`.

## Core metrics (define precisely before reporting)
**What the setup can count.** Every page load gets a new random id that lives in memory only (D73), so PostHog counts each page load as a new visitor. In this plan, a **visit** is one page load, up to the next reload or close. From M4 on, each visit sends one `visit_started`. We can count events and visits, but not people. An installed app or an open tab can stay in memory for days and is then still one visit.

**Without internet, nothing is counted (M4).** An event that cannot be sent is dropped and not sent later (D73), so practice offline is missing, and the numbers are too low mostly for people who use the app a lot or have installed it. A start can arrive without its end, or the other way round, so completion rates are estimates, and a rate per visit counts only visits whose `visit_started` arrived.

**Other known gaps (M4-06).** These make the numbers too low:
- Blockers for ads and tracking can stop requests to PostHog.
- A device or browser with "bot", "crawl", or "spider" in its user agent counts as a robot and sends nothing, for example some phones of the brand Cubot.
- If the PostHog server hangs, the browser can refuse further events until the open ones end. There is no second try.
- Very old browsers without `crypto.randomUUID` send nothing.

Robots that do not name themselves still count and make the numbers too high.

| Metric | Definition | Events | Measurable as defined? |
|--------|------------|--------|------------------------|
| Activation rate (M4, replaces the home activation rate) | Visits with at least one `question_answered` with `source = "practice"`, `exam_started`, `flashcard_rated`, or `tip_exercises_started`, divided by all visits with `visit_started`, per week. The question on the home page and the word game do not count | `visit_started`, `question_answered`, `exam_started`, `flashcard_rated`, `tip_exercises_started` | Yes, per visit |
| First question follow rate (M2c) | Visits with `question_answered` with `source = "home"` that is followed by at least one `question_answered` with `source = "practice"`, `exam_started`, `flashcard_session_started`, or `tip_exercises_started`, divided by all visits with `question_answered` with `source = "home"`, per week | `question_answered`, `exam_started`, `flashcard_session_started`, `tip_exercises_started` | Yes, per visit |
| Main button share (M2c) | Visits with `module_selected` with `source = "continue"`, divided by visits with any `module_selected`, per week | `module_selected` | Only as a lower bound, because new users do not see the button |
| Hidden translation share (M2c) | `question_answered` with `translation = "hidden"`, divided by all `question_answered`, both with `source = "practice"`, per week | `question_answered` | Yes, per answer |
| Exam completion rate | `exam_completed` divided by `exam_started` | `exam_started`, `exam_completed`, `exam_abandoned` | Yes, per attempt |
| Simulation pass rate | `exam_completed` with `passed = true` divided by all `exam_completed` | `exam_completed` | Yes, per attempt |
| Flashcard session completion rate | `flashcard_session_completed` divided by `flashcard_session_started`, per week, reported with the weekly number of completed sessions | `flashcard_session_started`, `flashcard_session_completed` | Yes, per session |
| Studied-before share (M2b) | Visits with at least one `flashcard_session_started` with `due_count` above 0, divided by visits with at least one `flashcard_session_started`, per week | `flashcard_session_started` | Yes, per visit, but only as a sign that people come back |
| Beyond-goal share (M2b) | Visits with at least one `flashcard_session_started` with `beyond_goal = true`, divided by visits with at least one `flashcard_session_started` with `new_count` above 0, per week | `flashcard_session_started` | Yes, per visit |
| Practice follow rate (M2b) | `flashcard_session_completed` with `next_step = "practice"` that is followed in the same visit by `flashcard_practice_started`, before the next `flashcard_session_started`, divided by all `flashcard_session_completed` with `next_step = "practice"`, per week | `flashcard_session_completed`, `flashcard_practice_started`, `flashcard_session_started` | Yes, per completed session |
| Exercise start rate (M3) | `tip_opened` that is followed in the same visit by at least one `tip_exercises_started` with the same `slug`, divided by all `tip_opened`, per week | `tip_opened`, `tip_exercises_started` | Yes, per tip and visit |
| Exercise completion rate (M3) | `tip_completed` divided by `tip_exercises_started`, per week | `tip_exercises_started`, `tip_completed` | Yes, per round of exercises |
| Word game share (M3b) | Visits with at least one `word_game_started`, divided by visits with at least one `word_game_started`, `flashcard_session_started`, or `tip_exercises_started`, per week | `word_game_started`, `flashcard_session_started`, `tip_exercises_started` | Yes, per visit |
| Word game completion rate (M3b) | `word_game_completed` divided by `word_game_started`, per week | `word_game_started`, `word_game_completed` | Yes, per round |
| Menu share (M3e) | Visits with `module_selected` with `source = "menu"`, divided by all visits with `visit_started`, per week | `module_selected`, `visit_started` | Yes, per visit |
| Progress page share (M3e) | Visits with `module_selected` with `module = "progress"`, divided by all visits with `visit_started`, per week | `module_selected`, `visit_started` | Yes, per visit, but only for openings with the menu |
| Installed share (M4) | Visits with `visit_started` with `installed = true`, divided by all visits with `visit_started`, per week | `visit_started` | Yes, per visit, but not as a number of installations |

Removed for v1: return rate (D1, D7), because cookieless in-memory analytics cannot recognize returning visitors (decision D5).

Replaced on 2026-12-22 (approved by the human): "Activation" and "Weekly flashcard sessions per active visitor", because both needed to recognize people across page loads.

Replaced on 2026-12-25 (M4): "Home activation rate" (visits with `module_selected` that go on to practice). It missed everyone who starts on another page, for example from a search engine, and everyone who leaves the home page without a tap. `visit_started` counts them.

Replaced on 2026-12-24 (M3): "Tip read rate" (`tip_completed` divided by `tip_opened`). A tip is done after its exercises (D57), so the rate would not have shown reading. It also mixed two problems with different solutions: people do not start the exercises, or they do not finish them.

Limits of the measurable metrics:
- They count visits, attempts, sessions, or openings, not people. Someone who takes 10 exams counts 10 times.
- Exam completion rate uses event totals from the same time window. Do not join the events by visitor, because a reload during an exam breaks the link. Do not calculate it from `exam_abandoned`, which misses everyone who leaves without cancelling. An exam that expires while the app is closed is counted when the user comes back, possibly in a later week, or never.
- Exam completion rate and simulation pass rate include exams that ended because the time ran out, also those the user had left. Always report the share with `duration_sec` = 3600 next to them.
- Simulation pass rate covers finished exams only, not cancelled ones. It cannot show first-attempt results or improvement per person.
- **Activation rate:** visits with only study mode or only the progress page do not count as activated, because they send no practice event. The same holds for going on with a running exam. A reload in the middle of practice starts a new visit, which can stay without practice. Report it split by `page` of `visit_started`, because people who come from a search engine for one lesson behave differently from people on the home page. Report the visits with `word_game_started` next to it.
- **First question follow rate** shows what people do after they answered, not that the question caused it: people who answer are more interested anyway. Study mode sends no event, so people who go on there are missing. From M2e on, the section page comes between the answer and the first practice question. So report two steps: visits with `source = "home"` that go on to any `module_selected`, split by `module`, and then this rate. In the first step, count `section` as well as `first_question`, because the boxes of the sections stay on the page after the answer. The answer is not saved (D53), so one person can answer in several visits, and also more than once in a visit. Count each visit once, and never read the number of home answers as a number of new users. How many new users saw the question without answering is unknown: `visit_started` with `page = "home"` counts new and returning users together.
- **Main button share** mixes new and returning users. Use it as a trend, and report next to it how many visits with `source = "continue"` go on to a `flashcard_rated`, a `question_answered` with `source = "practice"`, an `exam_completed`, or a `tip_exercises_started`. Report it per `module`: the button shows an exam or questions (`citizenship_test`), or cards or a mini lesson (`b1`), depending on the case (D47, M3-08).
- **Hidden translation share** counts answers, not people: one person who practices a lot with a hidden translation counts many times. It does not cover study mode and exams. Do not read a difference in `correct` as an effect of the translation, because people who hide it probably know more German.
- Flashcard session completion rate: "completed" means that every card of the session was rated and none is waiting to come back after "No". Use event totals from the same time window. Do not join the events by visitor, for the same reason as with exams.
- The rate is a lower bound for finished study. A reload ends a session without an event, and a user who finishes the rest in a new session sends two starts and one completion. Sessions that were left or replaced also have a start without an end.
- Sessions differ in size (1 to 50 cards), and long ones are easier to leave. Always report mixed sessions (`deck_id = "mixed"`) separately. Compare decks or weeks only together with the average of `due_count` + `new_count`. The rate does not show how often one person studies.
- **Studied-before share:** a card is due one day after its rating at the earliest, so a session with due cards means that this browser was used for flashcards on an earlier day. It does not show how many people come back, how often, or after how long, and it misses people who come back when nothing is due. One person with many visits counts many times.
- **The mixed session cannot be shown to bring people back.** That needs the same person on several days, which this setup cannot see (D5). Do not compare the share between mixed and deck sessions: a mixed session takes the due cards of all decks, so it has due cards more often by design. Compare the weekly share before and after the release, as a hint and not as proof.
- **Beyond-goal share:** the goal is 10 new cards a day for everybody (D62), so the share means the same for all visits. It misses people who would like more than 10 but stop at the goal.
- **Practice follow rate** counts who started a round, not who finished it or learned from it. All steps happen in one visit, because a reload ends the session, so joining by visit is safe here.

- **Since M3,** `tip_exercises_started` also counts for the activation rate and for the first question follow rate, like `flashcard_rated` and `flashcard_session_started`. Otherwise people who use only the tips would look inactive.
- **Exercise start rate** is a lower bound. A reload counts as a new opening, and people who only read are not a failure: the tip can have helped them. Whether somebody read a tip cannot be measured. Known robots send nothing (D73), others can add openings.
- **Exercise completion rate:** every round counts, also a repeated one. Use event totals from the same time window. A reload ends a round without an event.
- **Tips:** 20 tips share the events, so most tips will have fewer than 30 for a long time. Compare single tips only above that number, and until then groups of tips. The group is in the content file of the tip.
- **Word game share** shows how many of the visits with B1 practice include the game. It does not show how many people saw the box on German B1, or opened the game without guessing a letter.
- **Word game completion rate:** use event totals from the same time window. A reload ends a round without an event, so the rate is a lower bound.
- **The game does not count for the activation rate or the first question follow rate.** It is an extra (P17), like the practice round.
- **Changes to older metrics with the menu (M3e):**
  - **First question follow rate:** in its first step, count `menu` like `section`, but leave out `module = "progress"`. The rate itself does not change.
  - **Main button share:** divide only by visits with a `module_selected` whose `source` is not `menu`. So it still compares the elements of the home page with each other.
- **Installed share** does not show how many people installed the app, because one person can have many visits, and an installed app can stay open for days. Use it as a trend.
- **Menu share** shows how much the menu is used, not that it changed how people move. That would need numbers from before the menu, and analytics have never been on. The Home tab is missing.
- **Progress page share** does not show how many people looked at the page for long, or whether it was empty for them.

## Events

### Navigation and settings
| Event | Fires when | Properties | Status |
|-------|------------|------------|--------|
| `module_selected` | User activates a link to a section on the home page (see M0 event details) | `module`: `citizenship_test` or `b1` | implemented |
| | Changes (M2c) | user goes from the home page to a section or a part of it; new property `source`: `section`, `continue`, `first_question` | implemented |
| | Changes (M3e) | also a tab of the menu, on every page that shows it; new `source`: `menu`; new `module`: `progress`, only with `menu` | implemented |
| `state_selected` | User picks a state other than the saved one (see M1 event details) | `state`: one of the 16 state codes | implemented |
| `ui_language_changed` | User switches to the other language in the header switcher (see M0 event details) | `from`, `to`: `tr` or `en`, always different | implemented |
| `content_language_mode_changed` | User picks a mode other than the active one (see M1 event details) | `mode`: `de`, `de_tr`, `de_en` | retired (M2c-02) |
| `visit_started` | Once per page load, on the first page with a language (see M4 event details) | `language`: `tr` or `en`, `page`: kind of the first page, `installed`: true or false | implemented |
| `progress_exported` | The backup file was shared, or its download started (see M4 event details) | none | implemented |
| `progress_imported` | A backup file was loaded and saved (see M4 event details) | none | implemented |
| `pwa_installed` | App is installed to the home screen | none | retired (M4, never built) |

### Einbürgerungstest
| Event | Fires when | Properties | Status |
|-------|------------|------------|--------|
| `question_answered` | User answers a question in a practice or review session, not in study mode or an exam | `scope`: `general` or `state`, `question_id`, `correct` | implemented |
| | Change (M2c-02) | new property `translation`: `tr`, `en`, `hidden` | implemented |
| | Changes (M2c-03) | also the question on the home page; new property `source`: `home` or `practice` | implemented |
| `question_bookmarked` | User adds a bookmark | `question_id` | implemented |
| `review_session_started` | User starts a session with only wrong or only bookmarked questions | `type`: `wrong` or `bookmarked`, `count` | implemented |
| `exam_started` | User starts a new exam simulation, once per attempt | `state`: one of the 16 state codes | implemented |
| `exam_completed` | An exam is submitted by the user or because the time is over, once per attempt | `score`, `passed`, `duration_sec`, `unanswered` | implemented |
| `exam_abandoned` | User cancels the running exam and confirms | `answered_count`, `elapsed_sec` | implemented |

Exact rules and allowed values are in "M1 event details".

### B1 flashcards
| Event | Fires when | Properties | Status |
|-------|------------|------------|--------|
| `flashcard_session_started` | User starts a session with at least one card, for one deck or mixed, not a practice round | `deck_id`, `due_count`, `new_count` | implemented |
| | Changes (M2b) | `deck_id` can be `mixed`; new property `beyond_goal` | implemented |
| `flashcard_rated` | User rates a card for the first time in a session, not when it comes back after "No" and not in a practice round | `deck_id`, `rating`: `again` or `good`, `is_new` | implemented |
| | Change (M2b) | in a mixed session, `deck_id` is the deck of the card | implemented |
| `flashcard_session_completed` | The last card of a session is rated and does not come back | `deck_id`, `cards_reviewed`, `duration_sec` | implemented |
| | Changes (M2b) | `deck_id` can be `mixed`; new property `next_step`: `practice`, `more_cards`, `tomorrow` | implemented |
| `flashcard_practice_started` | User starts a practice round with the words of a session that got "No" | `deck_id` | implemented |

Exact rules and allowed values are in "M2 event details".

### B1 tips ("Mini lessons" in the app)
| Event | Fires when | Properties | Status |
|-------|------------|------------|--------|
| `tip_opened` | A tip is on the screen for the first time in this visit | `slug` | implemented |
| `phrase_copied` | A ready phrase was copied with its button | `slug` | implemented |
| `tip_exercises_started` | User starts a round of exercises with the button | `slug` | implemented |
| `tip_completed` | User answers the last exercise of a round | `slug`, `wrong`: ids of the exercises answered wrong | implemented |

Exact rules and allowed values are in "M3 event details".

### B1 word game
| Event | Fires when | Properties | Status |
|-------|------------|------------|--------|
| `word_game_started` | User guesses the first letter of a round | none | implemented |
| `word_game_completed` | The last word of a round ends, solved or not | `cards`: ids of the words in the round, `wrong`: ids of those not solved | implemented |

Exact rules and allowed values are in "M3b event details".

## M0 event details

All properties are required, and no others are allowed.

```ts
type M0Events = {
  module_selected: {
    module: "citizenship_test" | "b1";
    source: "section" | "continue" | "first_question"; // the element on the home page
  };
  ui_language_changed: { from: "tr"; to: "en" } | { from: "en"; to: "tr" };
};
```

### `module_selected`
- **Decision it supports:** which module gets the next investment, and which card comes first on the home page.
- **Fires:** once per activation of one of the elements in the table below, by click, tap, or Enter, in the link's click handler. Links into the citizenship test send `citizenship_test`, links into German B1 send `b1`.
- **Must not fire:** when a module page loads or renders; on direct URLs, reloads, or browser back and forward; from links outside these elements (logo, footer, not-found page; the menu is an exception from M3e on, see below); when a link is only shown, hovered, or focused.
- **From M2c-03 on,** the event means "the user goes from the home page to a section or a part of it". It fires once per activation of one of these, and `module` is the section that it opens:

  | `source` | Element on the home page |
  |----------|--------------------------|
  | `section` | new users: the box of a section. Returning users: the heading of a section box, or a row in it (practice, mistakes, exam simulation, flashcards, mini lessons) (D51, M3-08). `module` is the section of the box |
  | `continue` | the main button in the box for returning users, whatever its text is. `module` is `b1` for today's cards or the next mini lesson, and `citizenship_test` for a running exam or practice questions (D47) |
  | `first_question` | one of the two links under "What would you like to do next?" after the first question is answered (D52). `module` is `citizenship_test` or `b1`, the section the user chose |

  It is sent in the click handler, once per tap, also if a session or an exam is already running. For today's cards, `flashcard_session_started` follows when `/b1/mixed` is ready (D46). Practice questions have no start event. After `first_question`, only the page of the section opens and nothing starts by itself (D52). **Questions:** does the main button get used, does the first question lead into a section, and into which one? If almost nobody uses the main button, today's cards are the wrong thing to put first. Links to other places (logo, footer) send nothing.
- **No property for the row (M2d).** The event does not say which row the user chose, or whether it was the heading. The next event often shows it: `question_answered`, `review_session_started`, `exam_started`, `flashcard_session_started`, or `tip_opened`. If a visit has none of them, the row stays unknown. This is accepted, because no decision depends on it yet.
- **`continue` with `b1` can mean cards or a mini lesson (M3-08).** There is no extra value for it. The next event shows it: `flashcard_session_started` for cards, `tip_opened` for a lesson. It stays unknown only if a mixed session was already running, the lesson was already opened in this visit, or the user left before the page was ready. The app chooses between the two by fixed rules, so no decision depends on the difference.
- **Do not compare the sections by the number of `section` events.** For returning users, the citizenship test has up to four links and German B1 has three. Count visits, and look at what follows.
- **The menu (M3e, D65).** Three of the four tabs send the event. The rest of this section stays valid for the home page.

  ```ts
  module_selected:
    | { module: "citizenship_test" | "b1"; source: "section" | "continue" | "first_question" | "menu" }
    | { module: "progress"; source: "menu" };
  ```

  | Situation | Event |
  |-----------|-------|
  | Tap on the tab "Citizenship test", from a page outside `/test` | `module_selected` with `citizenship_test`, `menu` |
  | Tap on the tab "German", from a page outside `/b1` | `module_selected` with `b1`, `menu` |
  | Tap on the tab "Progress", from another page | `module_selected` with `progress`, `menu` |
  | Tap on a tab while the user is already in that section, for example "German" on the list of mini lessons | none |
  | Tap on the tab "Home", or on the logo | none |
  | The menu is shown, moves with the width of the window, or is hidden on a page | none |
  | `/progress` is opened directly, by reload, with back and forward, or with a link that is not the menu | none |
  | Double click on a tab | one event |
  | Language switch on any page | no `module_selected` |

  Send it in the click handler of the tab, by the same rules as for the home page. "Outside" is decided by the address before the tap, without the language: `/test`, `/b1`, or `/progress` and everything below it. The value is the same on phone and desktop. **Questions:** do people use the menu, or only the links on the home page? Does anybody use the progress page? If almost nobody does, it gets no more work, and its tab could go.
- **Which page the tap came from is not sent.** No decision depends on it yet.
- **No property for "new or returning".** It would describe the saved history of the user.
- **Accepted gap:** opening a link with a middle click or the context menu is not counted.

### `ui_language_changed`
- **Decision it supports:** whether the default language rule (D3) is right. Many `en` to `tr` switches would suggest that Turkish speakers land on English.
- **Fires:** once when the user picks the other language in the header switcher, in the switcher's own handler. `from` is the language before the switch, `to` is the one chosen.
- **Must not fire:** on the automatic language choice at `/` (browser language or saved choice); on opening a `/tr/...` or `/en/...` URL directly; on browser back and forward between languages; on initial i18n setup or reload; when the user picks the language that is already active. Do not attach it to a general "language changed" listener or to route changes.
- **New tab or window:** a Cmd, Ctrl, or Shift click on the other language counts once, although the current page keeps its language. The user chose that language and the choice is saved. A middle click or the context menu is not counted (accepted gap, as for `module_selected`).
- **Not the same as** `content_language_mode_changed`, which is about question content.
- **From M2c-02 on,** the page language also decides the language of the translations. A switch can then mean "I want the other translation", not only "the page is in the wrong language". Keep this in mind when judging D3.
- **From M3e on,** both languages are always visible as "TR | EN" (D65). The event, its values, and its rules do not change: a tap on the filled, current language sends nothing.

Both events lead to a new URL. Use client-side navigation: a full page load would start a new visit and could lose the event. Nothing may fire during prerendering.

## M1 event details

All properties are required, and no others are allowed. Numbers are whole numbers. `StateCode` is the type in `src/citizenship/question.ts`: `bw`, `by`, `be`, `bb`, `hb`, `hh`, `he`, `mv`, `ni`, `nw`, `rp`, `sl`, `sn`, `st`, `sh`, `th`.

```ts
type M1Events = {
  state_selected: { state: StateCode };
  question_answered: {
    scope: "general" | "state";
    question_id: string; // catalog id, "gen-001" or "bw-001"
    correct: boolean;
    source: "home" | "practice";
    translation: "tr" | "en" | "hidden"; // at the moment of the answer
  };
  question_bookmarked: { question_id: string };
  review_session_started: { type: "wrong" | "bookmarked"; count: number }; // count: 1 to 310
  exam_started: { state: StateCode };
  exam_completed: {
    score: number; // 0 to 33
    passed: boolean; // score is 17 or more
    duration_sec: number; // 0 to 3600, and 3600 only when the time ran out
    unanswered: number; // 0 to 33
  };
  exam_abandoned: {
    answered_count: number; // 0 to 33
    elapsed_sec: number; // 0 to 3600
  };
};
```

### Rules for all M1 events
- Nothing fires during prerendering, on page load, on reload, on a UI language switch, or when saved progress is read. The one exception is `exam_completed` for an expired exam.
- A change that arrives from another tab sends nothing in this tab.
- Events fire also when progress cannot be saved (D21).
- **The chosen state may be sent.** `requirements.md` section 14 forbids personal data and does not mention the state. The state is one of 16 values, picked for practice, and is not linked to a person or a lasting id, so this plan treats it as not personal. Send only the code, never a location from the browser or the network. The id of a state question also reveals the state.
- Never send answer texts, the chosen answer, or `startedAt`, which identifies one attempt.

### `state_selected`
- **Decision it supports:** which state's questions get their translations reviewed first.
- **Fires:** once when the user picks a state that differs from the saved one, including the first choice. `state` is the new state.
- **Must not fire:** when the saved state is loaded or shown, or when the user picks the same state again.
- **Accepted gap:** in some browsers the arrow keys change a select field step by step, and each step counts. Returning users who keep their state send nothing, so use `exam_started` to see which states are in active use.

### `content_language_mode_changed` (retired)
- **Decision it supports:** whether the default mode is right, and whether the Turkish or the English translations get more work.
- **Fires:** once when the user picks a mode that differs from the active one. The active mode is the saved choice, or the default for the page language if there is none (D21). `mode` is the new mode.
- **Must not fire:** when the user confirms the active mode, or when the default changes because the user switched the UI language.
- **Accepted gap:** the arrow keys select each mode they pass, and each step counts.
- **Limit:** it counts changes. It does not show how many people use each mode.
- **Retired with M2c-02:** the choice of a mode is gone, so nothing can send it. The new button still calls `chooseContentLanguage`, but sends no event. The property `translation` of `question_answered` answers its questions better: it shows what people really use, also if they chose it long ago.
- **No event for "Hide translation" / "Çeviriyi gizle".** Clicks would count people who try it out, and miss everyone whose choice is saved, including a saved "German only".

### `question_answered`
- **Decision it supports:** which questions need a better explanation or translation (low share of `correct`), and it feeds the activation rate.
- **Fires:** once when the user answers a question in a session on `/test/practice`, including sessions started from the review page. Only the first answer to that question in that session counts. The same question in a later session counts again.
- **Must not fire:**
  - in study mode. It shows the correct answer from the start, so there is no answer to record, and D23 does not count reading as seen. An event per viewed question would be noisy and would distort `correct`.
  - in an exam. Answers can change until the exam is submitted, and `exam_completed` reports the result.
  - when a question is shown, skipped, or left, or when the user goes back to an answered question.
- **`source` (M2c-03):** `practice` for a session on `/test/practice`, however it was started, `home` for the question on the home page. The home question fires once per answer, and an answer is final while the page is open. It must not fire when the question is shown, on a language switch, or on a reload. The answer is only a try and is not saved (D53). So the question is open again after a language switch, after leaving the page, and on the next visit, until the user has practiced something. A new answer then sends a new event. **Question:** does the first question lead people into a section, and then to practice?
- **Use only `source = "practice"`** to judge questions by `correct`. The home question is always `gen-006`, and new users answer it before they have learned anything. Practice can show `gen-006` as new afterwards (D53). Some people then already know the answer, so its `correct` in practice can be a little too high.
- **`translation` (M2c-02):** what the user could see at the moment of the answer: `tr` or `en` (the page language), or `hidden`. A click on the button after the answer changes nothing. **Questions:** is the translation hidden often enough to keep the button at every question, and which translations get more work first?
- **Change to the plan:** the property `mode` is removed, because only one value was left.

### `question_bookmarked`
- **Decision it supports:** which questions people find hard or important, as a second signal for reviewing explanations.
- **Fires:** once when the user adds a bookmark, on any page that offers it.
- **Must not fire:** when a bookmark is removed, or when a question is flagged in an exam.

### `review_session_started`
- **Decision it supports:** whether reviewing mistakes and bookmarks is used enough to invest in it.
- **Fires:** once when a session with only wrong or only bookmarked questions is created because the user chose it. This covers both ways in: the review page, and practice mode with the filter `wrong` or `bookmarked`. `count` is the number of questions in the session.
- **M2c-02:** a practice session that starts at once from another page (`requestStart("practice")`, D46) sends nothing, also if `nextPractice` picks only wrong questions. The app chose them, not the user. The answers in it are normal `question_answered`.
- **Must not fire:** when `/test/review` is opened, when there are no matching questions, for the filters `all` and `unseen`, or when the user returns to a session that is already open.

### Exam events: one start, at most one end
| Situation | Event |
|-----------|-------|
| User starts an exam and none is running | `exam_started` |
| Reload, return to the page, language switch, or second tab while an exam runs | none |
| User submits and confirms | `exam_completed` |
| Time runs out while the app is open | `exam_completed` with `duration_sec` 3600 |
| Time ran out while the app was closed, and the user reloads or returns to any test page | `exam_completed` with `duration_sec` 3600, sent at that moment |
| Reload of the results page, or a second submit | none |
| User cancels and confirms | `exam_abandoned` |
| User leaves the page or closes the tab | none, the exam keeps running |
| User never comes back | none, the attempt has a start without an end |
| Exam cannot continue because a question no longer exists (D22), whether discarded or expired | none |

Exception: if the browser storage is full, an exam whose time is over cannot be removed, so `exam_completed` is sent again on each page load (D27).

If two tabs act at the same moment, an event can be sent twice (accepted in D21).

### `exam_started`
- **Decision it supports:** whether the exam mode is used, and for which states. It is the denominator of the exam completion rate.
- **Fires:** in the click handler, only when `startExam` returns `true`. `state` is the state stored in the new exam.
- **Must not fire:** when a running exam is resumed. Do not attach it to the exam page being shown.

### `exam_completed`
- **Decision it supports:** whether the preparation works (pass rate), and whether 60 minutes is a real problem for users (share of 3600, `unanswered`).
- **Fires:** only in the caller that gets an attempt back from `submitExam`: the submit handler on the exam page, or the expiry check in `test-layout.tsx`. All values come from that attempt.
- **Must not fire:** when `submitExam` returns `null`, or when the results page is shown.
- **Values:** `duration_sec` is the time from start to submit, including time away from the app. Round it down, so that 3600 always means the time ran out. No extra property for the reason is needed.

### `exam_abandoned`
- **Decision it supports:** whether people give up early or late, and so whether a shorter exam is worth testing.
- **Fires:** once after the user confirms the cancellation and a running exam was really removed. `elapsed_sec` is the time since the start, rounded down and at most 3600.
- **Must not fire:** when the confirmation is opened or closed without cancelling, on leaving the page or closing the tab, when the time ran out and the exam was already submitted, or when a broken exam is discarded.
- **Limit:** it counts only deliberate cancellations, so it is lower than the real number of abandoned exams.

## M2 event details

All properties are required, and no others are allowed. Numbers are whole numbers. `Rating` is the type in `src/b1/card.ts`. The session is defined in D35, the rating rules in D34 and D36. For M2b: the goal in D39, the mixed session in D40, the report and the practice round in D41. For M2c: D43, D46, D47, and D49. For M3c: D62, the same goal of 10 new cards a day for everybody. For M3d: D64, two ratings instead of four.

```ts
type M2Events = {
  flashcard_session_started: {
    deck_id: string; // id of an existing deck, for example "behoerden". M2b: or "mixed"
    due_count: number; // due cards in this session: 0 to 50, M2b: 0 to 40
    new_count: number; // 0 to 10, new cards in this session
    beyond_goal: boolean; // M2b: new_count is above what was left of today's goal
  }; // due_count + new_count is at least 1 and at most 50, also mixed
  flashcard_rated: {
    deck_id: string; // always the deck of the card, never "mixed"
    rating: Rating; // "again" for the button "No", "good" for "Yes"
    is_new: boolean; // the card had never been rated before
  };
  flashcard_session_completed: {
    deck_id: string; // same value as in its start
    cards_reviewed: number; // different cards: 1 to 50, also mixed
    duration_sec: number; // 0 or more, no upper limit
    next_step: "practice" | "more_cards" | "tomorrow"; // M2b: the step the report suggests
  };
  flashcard_practice_started: { deck_id: string }; // M2b: same value as in the session before it
};
```

**M2b (implemented):** the parts marked M2b were added with their feature: `beyond_goal` in M2b-02, `"mixed"` and the maximum of 40 due cards in M2b-03, `next_step` and `flashcard_practice_started` in M2b-04. A session has at most 50 cards: 40 due (D40) and 10 new (D62).

### Rules for all M2 events
- Nothing fires during prerendering, on page load, on reload, on a UI language switch, or when saved progress is read. There is no exception.
- **M2c-03:** after a tap on the main button of the home page, `flashcard_session_started` is sent from an effect on `/b1/mixed`, as soon as the cards and the progress are ready (D46). This is the only event that is not sent in a handler. It still needs a tap in this visit, and `takeStartRequest` allows it once per tap. After a reload the request is gone.
- Fire in the click or key handlers, or in a function that only they call (M2b: `startSession`, D40), never when a page, a card, or the summary is shown. The keys 1 to 4 and the buttons count the same.
- A change that arrives from another tab sends nothing in this tab.
- Events fire also when progress cannot be saved (D21). After a reload the unsaved ratings are gone, so the same cards can be started and rated again, and count again.
- `deck_id` comes from the deck file, never from the URL text. An unknown deck sends nothing. The one other value is the fixed text `mixed` for a mixed session (M2b), so no deck may have the id `mixed`.
- Never send the word, the translation, the due date, the streak, the saved `newCardLimit` of older versions, the cards per day or the week (M2c), or `startedAt`.

### One session: one start, at most one completion
"No" and "Yes" are the two buttons under "Did you know it?" (D64). They send the `rating` `again` and `good`. The values `hard` and `easy` are gone. Analytics have never been on in production, so there are no older numbers with them.

| Situation | Event |
|-----------|-------|
| User clicks start and the session has at least one card | `flashcard_session_started` |
| Nothing is due and there are no new cards to offer (until M2b also: the limit is reached), so there is no start button | none |
| M2b: user starts a mixed session | one `flashcard_session_started` with `deck_id = "mixed"`, not one per deck. The same from the box, the start screen, and the report |
| M2c: user taps the main button on the home page for today's cards | `module_selected`, then one `flashcard_session_started` with `mixed` when the page is ready |
| M2c: the same, but a mixed session is already running, or no card is left when the page is ready | only `module_selected` |
| M2b: user opens `/b1/mixed` directly, or the box only leads back to a running mixed session | none |
| M2b: user takes 10 more new cards after the goal, on a start screen or in the box | a normal `flashcard_session_started` with `beyond_goal = true`, each time |
| User clicks start, but another tab has just rated the last available cards, so the selection is empty | none, no session starts |
| First rating of a card in this session | `flashcard_rated` with the chosen rating |
| Rating of a card that came back after "No" | none, whatever the user chooses |
| The last card is rated "Yes", first time or repeat | `flashcard_session_completed`, after `flashcard_rated` if that fires |
| The last card is rated "No" | no completion, the card comes back |
| Reload during a session | none. The session is gone. A new start on the same day is a new `flashcard_session_started` |
| Language switch, or leaving and coming back to the same deck | none, the session goes on |
| User leaves the deck or closes the tab | none, there is no clear moment for it (D35) |
| User starts another deck while a session is open | `flashcard_session_started` for the new deck, nothing for the old one |
| User opens another deck without starting it | none, the old session stays open |
| User closes the summary (until M2b-04), or leaves the report | none |
| M2b: the report is shown | none. The suggested step is in `flashcard_session_completed` |
| M2b: user starts the practice round | one `flashcard_practice_started`, no `flashcard_session_started` |
| M2b: user flips, rates, repeats, finishes, or leaves cards in a practice round | none |
| M2b: second practice round for the same session | cannot happen. The round replaces the report, and its own report never suggests practice |
| User starts the same deck again after the summary | `flashcard_session_started`, if there are cards |
| Double click on start | one `flashcard_session_started` |
| Double click on a rating | one `flashcard_rated`. The next card is not flipped yet, so the second click rates nothing |
| Midnight during a session | no extra event. Each event counts for the moment it is sent |

**One German B1 page (M2c-04):** `/b1` and `/b1/cards` are one page now. No event and no metric uses the page address, so nothing changes in the plan. "The box" in this table is the mixed deck on that page. The value stays `mixed`, whatever the button is called. Old addresses that lead to the new page (D49) send nothing, and opening the page, the week, or the streak sends nothing either. The goal still means new cards only, so `beyond_goal` does not change, although the bar shows new cards and repeats together (D43).

There is no `flashcard_session_abandoned`. Leaving cannot be seen reliably, and starts minus completions already gives the number of unfinished sessions.

### `flashcard_session_started`
- **Decision it supports:** which topics get more cards or new decks, and whether the goal of 10 new cards fits. It is the denominator of the flashcard session completion rate.
- **Fires:** once in the click handler of the start button (M2c: or for a start request from the home page, see the rules above), after `selectCards` returned at least one card and the session was created. `due_count` is the length of `due` and `new_count` the length of `fresh` in that result. They are not the totals of the deck.
- **`beyond_goal` (M2b):** `true` if `new_count` is above the number of new cards that were left of today's goal just before the start (`newCardsLeft`), otherwise `false`. So it is `false` for a session with only due cards, also after the goal is reached. Since D62 the goal is always 10, and a saved goal of an older version changes nothing. **Question:** do people go beyond the goal? If many do, a higher goal for everybody is worth testing. If almost nobody does, "10 more" can take less space.
- **Mixed session (M2b):** `deck_id` is `mixed`. `due_count` and `new_count` are the sums over all decks. **Question:** do people choose the mixed session or a single deck? This decides which of the two comes first on the page. Count only the first start of each visit for this: the step `more_cards` always starts a mixed session, also after a deck session, so all starts together would make the mixed session look too popular. From M2c on, also leave out visits in which `module_selected` with `source = "continue"` and `module = "b1"` comes before the first start with no `tip_opened` between them, because for cards this button always starts a mixed session. With a `tip_opened` between them, the button led to a mini lesson, and the user chose the session later.
- **After M2b,** starts per deck cover only the sessions with one deck. To compare the use of decks, count `flashcard_rated` by `deck_id`.
- **Must not fire:** when the deck page is opened, when an open session is shown again, or when a session for this deck is still running.

### `flashcard_rated`
- **Decision it supports:** which decks are too hard or too easy and need work, from the ratings of new cards: "Yes" on a new card means that the user knew the word before (D64). Whether the Leitner intervals fit, from the ratings of due cards: many "No" means that they are too long, almost only "Yes" that they may be too short. It also feeds the activation rate.
- **Fires:** once per card and session, when the user rates a flipped card and `isRepeat(session)` is `false`. `rating` is the button the user chose. `is_new` is `true` if the card had no entry in `progress.cards` just before the rating, so read it before `rateCard`.
- **Mixed session (M2b):** `deck_id` is the deck of the card, not `mixed`. The decision is about the cards of a deck, and `mixed` would hide which deck needs work.
- **Must not fire:** when a card is shown, flipped, or skipped by leaving, for a repeat, or in a practice round (M2b). A practice round saves no ratings and comes minutes after the first answer, so it would distort the share of "No" like a repeat.
- **Why repeats are not sent:** the page saves every repeat as `again` (D35), whatever the user chose. Sending that value would report failures that did not happen. Sending the chosen value would mix an answer from a few minutes ago with real recall after days. Either way, the share of "No" would be distorted.
- **Card already rated in another tab:** the event still fires, because the user rated the card here, even if `rateCard` changes nothing. `is_new` is then `false`. The card counts once in each tab (accepted as rare).
- **No `card_id`:** 360 cards would rarely reach 30 ratings each, and a hard word is not the same as a bad card. The deck level is enough for the decisions above.
- **Limit:** users rate themselves. The event shows whether they think they knew the word, not whether the answer was right, and not how hard it was. Do not compare it with `correct` in `question_answered`.

### `flashcard_session_completed`
- **Decision it supports:** whether sessions have a good length, and so whether the goal of 10 new cards should change or due cards need a limit (M2b: whether the maximum of 40 fits). It is the numerator of the flashcard session completion rate.
- **Fires:** once in the rating handler, when the rating is not `again` and the card is the last one in `cardIds`. Check this before `nextCard` changes the session.
- **`next_step` (M2b):** the one step the report suggests when the session ends: `practice` (practice the words that got "No"), `more_cards` (go on with a mixed session, because due cards or new cards up to the goal are left, also if only due cards are left), or `tomorrow` (come back tomorrow, because nothing is due and the goal is reached or all cards are started). There is always exactly one. Compute it with `nextStep` from the progress that `rateCard` returns for the last rating (D41). If the report changes later, for example after midnight, nothing is sent again. It is what the app suggests, not what the user does. **Question:** does the report lead to practice? It is the denominator of the practice follow rate. Without it, a low number of practice rounds could also mean that few words got "No".
- **Going on** needs no property: after `more_cards`, it is a `flashcard_session_started` with `deck_id = "mixed"` after the completion in the same visit. It can also come from the box, which is accepted. "Come back tomorrow" cannot be followed up, because the next day is a new visit.
- **Must not fire:** when the summary is shown, shown again after a language switch, or closed, or at the end of a practice round (M2b).
- **`cards_reviewed`** counts different cards, not ratings: the number of different ids in `cardIds`, the same number as in the summary (D35, M2b: the report). A card that came back three times counts once. In a completed session it equals `due_count` + `new_count` of its start.
- **`duration_sec`** is the time from `startedAt` to the last rating, rounded down, and 0 if the clock was set back. It includes repeats and all time away, for example in another tab or on another page. Measuring only active time would need extra code for a small gain.
- **Reporting:** a session can stay open for hours, so report the median of `duration_sec`, never the average.

### `flashcard_practice_started` (M2b)
- **Decision it supports:** whether the practice round stays the first suggestion in the report, or gives way to new cards. It is the numerator of the practice follow rate.
- **Fires:** once in the click handler that starts the practice round, after the round was created with at least one card. `deck_id` is the value of the session before it, so `mixed` after a mixed session.
- **Must not fire:** when the report or the button is shown, when a running round is shown again, or on the second click of a double click. The short report after a round never offers another one, so there is at most one round per completed session.
- **Why a new event:** as a `flashcard_session_started`, a round would be a start without a completion, would lower the completion rate, and would count as study although it saves nothing.
- **No event for the end, no ratings, no number of words:** no decision depends on them yet.

### Not tracked: the daily goal
No event and no property. Everybody has the goal of 10 new cards a day, and the choice of another number is gone (D62). Whether 10 is right shows in two places: `beyond_goal = true` means that people want more, and a long median `duration_sec` or a low completion rate can mean that it is too much. Neither is proof.

## M3 event details

All properties are required, and no others are allowed. Users see the name "Mini dersler" / "Mini lessons" and the address `/b1/lessons` (D59). In events, code, and this plan, it is still called a tip. The tip is defined in D54, the pages and the round of exercises in D56, "done" in D57.

```ts
type M3Events = {
  tip_opened: { slug: string }; // slug of an existing tip, for example "satzbau"
  phrase_copied: { slug: string };
  tip_exercises_started: { slug: string };
  tip_completed: {
    slug: string;
    wrong: string[]; // 0 to 5 different exercise ids of this tip, for example ["satzbau-2"], in the order of the tip
  };
};
```

### Rules for all M3 events
- `slug` and the exercise ids come from the content file, never from the URL text. An unknown slug sends nothing.
- Nothing fires during prerendering, on a UI language switch, when saved progress is read, or for a change from another tab.
- `tip_opened` is the only event that is sent without an action of the user on the page. The other three are sent because of a tap or a key.
- Never call `track()` inside the update function of a state or a store. React can run such a function twice.
- Events fire also when progress cannot be saved (D21).
- Never send the chosen answer, the text of a phrase, the number of tips done, whether this tip was done before, or the day on which it was done.

| Situation | Event |
|-----------|-------|
| User opens a tip from the list, a link, a search engine, or the address bar | `tip_opened` |
| Language switch, back and forward, or coming back from the exercises, the list, or another tip | none, the tip was already opened in this visit |
| Reload of a tip page | `tip_opened`, because a reload starts a new visit |
| User opens the list of tips | none |
| User opens a tip with the main button on the home page | `module_selected` with `continue` and `b1`, then `tip_opened`, if it was not opened in this visit |
| User opens a tip from the box on the page German B1 | only `tip_opened`, if it was not opened in this visit |
| User taps "Try 5 questions" and a new round begins | `tip_exercises_started` |
| The button only leads back to a round that is still open | none |
| User taps "Try again" on the result | `tip_exercises_started`, a new round |
| Answers 1 to 4 | none |
| User answers the last exercise, right or wrong | `tip_completed` |
| The result is shown, or shown again after a language switch | none |
| User leaves halfway, or reloads | none, the round has a start without an end |
| User goes on to the next tip | `tip_opened` for that tip, if it was not opened in this visit |
| User opens a deck from a tip | none. A session in the deck sends its own events |

### `tip_opened` (M3-03)
- **Decision it supports:** which topics get more tips or a better place in the list. With `tip_exercises_started`, it separates two problems: few people find the tips, or the tip page does not lead to the exercises.
- **Fires:** in an effect of the tip page after hydration, once per `slug` and visit. A set of slugs in memory, outside the component, remembers what was sent: check it, add the slug, then call `track()`. This also covers the double effects of React StrictMode, a language switch, and a page that is mounted again. Do not use a ref or a state for it, because a new mount forgets them.
- **Must not fire:** for `NotFoundMessage`, or when a link is only shown, touched, or loaded in advance.
- **It stays in M4:** `visit_started` knows only the first page of a visit, and not which lesson it was. Page views of PostHog are not used (D73).

### `phrase_copied` (M3-03)
- **Decision it supports:** whether more tips get ready phrases.
- **Fires:** once per tap on a copy button, after the browser has confirmed the copy. The second click of a double click is ignored.
- **Must not fire:** when copying fails, or when the user selects and copies text without the button.
- **Reporting:** count visits with at least one `phrase_copied` per tip, divided by visits with `tip_opened` for the same tip. Do not count single copies, because one person may copy a whole list.

### `tip_exercises_started` (M3-04)
- **Decision it supports:** whether the button and the length of the tip page need work (few starts), or the exercises do (few completions). It is the denominator of the exercise completion rate.
- **Fires:** once in the click handler that creates a new round, after it was created. This includes "Try again".
- **Must not fire:** when the exercises are shown again after a language switch, or when an open round goes on.

### `tip_completed` (M3-04)
- **Decision it supports:** which exercise needs a better text, better options, or a check for a second right answer (an unusually high share in `wrong`), and which tip explains its topic badly. It is the numerator of the exercise completion rate.
- **Fires:** once in the handler of the last answer, together with `completeTip` (D57), also if the tip was done before. For the kind `build`, this is the tap on "Check". Check that this exercise has no answer yet before saving it, so that a double tap sends nothing twice.
- **Must not fire:** on "Next", or when the result is shown.
- **`wrong`:** empty if all answers were right. The number of right answers is 5 minus its length, so no second property is needed.
- **Reporting:** for the difficulty of an exercise, use only the first `tip_completed` per tip and visit, because the answers are known in a repeated round. People who stop halfway are missing, so an exercise that makes people give up shows in the completion rate, not in `wrong`.

### Not tracked
- **The group of a tip:** it follows from `slug`.
- **Each single answer:** it would send five events per round, and `wrong` already names the exercises.
- **The next step on the result:** the following `tip_opened` or `tip_exercises_started` shows it.

## M3b event details

All properties are required, and no others are allowed. The game is described in "M3b" in `TASKS.md` and in D61.

```ts
type M3bEvents = {
  word_game_started: Record<string, never>; // no properties
  word_game_completed: {
    cards: string[]; // the 5 different card ids of the round, for example "behoerden-001", in the order of the round
    wrong: string[]; // 0 to 5 of them: the words that ended with the 6th wrong letter, in the same order
  };
};
```

**Why two new events:** `module_selected` is only for links on the home page, and the game is not there (P19). A `flashcard_session_started` for the game would change the metrics of the flashcards, although the game rates nothing.

### Rules for both events
- **A guessed letter** is a letter that the round accepts: it was not tried before in this word, and the word is not over. Right and wrong letters count the same, and so do the keys on the screen and the real keyboard.
- Send the events in the handler of the guess, never when a page, a word, or the result is shown, and never inside the update function of a state or a store.
- Read the state of the round just before the guess and compare it with the state after it. A tap that changes nothing sends nothing. This covers double taps, a key that is held down, and keys such as Tab, digits, or Cmd + R. No extra flag is needed.
- Nothing fires during prerendering, on page load, on a UI language switch, or for something that happens in another tab.
- Card ids come from the deck files. They stay the same in both UI languages.
- **Never send** the letters, the number of wrong letters, the word, its meaning, whether the user had started the card before, or the time.
- The game sends no `flashcard_*` event.

| Situation | Event |
|-----------|-------|
| User taps the button in the box on German B1, or opens `/b1/game` directly | none |
| User taps "Start", and the first word is shown | none |
| First guessed letter of the first word, right or wrong | `word_game_started` |
| Double tap on that letter | one `word_game_started` |
| Every other letter, also the first one of words 2 to 5 | none |
| Words 1 to 4 end, solved or not | none |
| Word 5 ends, with the last open letter or the 6th wrong one | `word_game_completed`, before the result is shown |
| Double tap on that last letter | one `word_game_completed` |
| "Next", the result is shown, or shown again | none |
| "Play again", also with a double tap | none. The first letter of the new round sends a new `word_game_started` |
| "Play again", then the user leaves without a letter | none |
| Language switch in the middle of a round, or on the result | none, the same round goes on |
| User leaves halfway, or closes the tab | none, the round has a start without an end |
| User comes back in the same visit and the same round goes on | none |
| User comes back in the same visit and a new round begins | `word_game_started` with its first letter |
| Reload | none. The round is gone, and the first letter of the new round sends a new `word_game_started` |

### `word_game_started` (M3b-02)
- **Decision it supports:** whether the game gets more work or a better place, stays as it is, or goes. It is the denominator of the word game completion rate.
- **Fires:** once per round, with the first guessed letter while the round is at its first word and no letter was tried yet. A letter shows that somebody plays. Opening the page does not, and a reload or a search engine would add openings.
- **Playing again** needs no property: it is a second `word_game_started` after a `word_game_completed` in the same visit.
- **Accepted gap:** people who open the game and leave without a letter are not seen.

### `word_game_completed` (M3b-02)
- **Decision it supports:** whether a round has the right length and difficulty (completion rate, average length of `wrong`), and which words need a better meaning as the clue, or should leave the game.
- **Fires:** once in the handler of the guess that ends the last word. All values come from the round after this guess.
- **`cards`** is needed to judge `wrong`. Words that the user already started come first (P18), so some words come up far more often than others, and would also be missed more often.
- **Reporting:** the share of misses of a word is the number of rounds with its id in `wrong`, divided by the number of rounds with its id in `cards`. Only judge a word with at least 30 rounds. With 316 words and 5 per round, that takes about 1,900 rounds if all words come up equally often. Until then, compare decks: the id begins with the deck.
- **Limits:** a missed word can have an unclear meaning as the clue, or simply be unknown to the user. The number only says which words to look at. One person can play many rounds, and words of rounds left halfway are missing.

### Not tracked (M3b)
- **Each word or letter:** five or more events per round, and the ids at the end already name the words.
- **The tap on the box of German B1:** no decision depends on it yet. If the word game share is very low, look at it again, because the reason could be that nobody finds the box.

## Not tracked (M3e)
- **The page "My progress":** no event when it is shown, and none for its links. What people do next shows in the existing events, for example `review_session_started`. No scores, averages, numbers of words, or days practiced are ever sent, because they describe the saved history of the user.
- **Celebrations:** they only follow from `exam_completed` with `passed = true`, `tip_completed`, or the daily goal. No decision depends on them.
- **Deck colors and the marked word:** nothing to tap.

## M4 event details

```ts
type M4Events = {
  visit_started: {
    language: "tr" | "en"; // of the first page, from its address
    page: "home" | "test" | "b1" | "deck" | "lesson" | "other"; // kind of the first page
    installed: boolean; // started as an installed app
  };
  progress_exported: Record<string, never>; // no properties
  progress_imported: Record<string, never>; // no properties
};
```

### `visit_started` (M4-06)
- **Decisions it supports:** which kind of page brings people in and gets more work (`page`), whether Turkish or English gets it first (`language`), and whether a hint to install is worth building (`installed`, D70). It is the denominator of the activation rate.
- **Fires:** once per page load, from an effect in `root.tsx`, as soon as the address has a language. A variable in memory, outside the component, remembers that it was sent. Set it before calling `track()`, because React StrictMode runs effects twice.
- **It is the one event besides `tip_opened` and an expired exam that is sent without a tap.** The rules "nothing fires on page load" of the older events stay valid for those events.

| Situation | Event |
|-----------|-------|
| First page has a language, whichever page it is | one, with that page |
| `/`, which leads on to `/tr` or `/en`, also with `?lang=` | one, with `page = "home"`, after it has led on |
| A not-found page without a language | none, until the user goes to a page with a language |
| Every other page in the same page load, a language switch, back and forward | none |
| Reload, or a link opened in a new tab | a new one, because it is a new visit |
| The browser brings the page back from its memory, or the user returns to an open tab or app | none |
| Prerendering during the build, and known robots (D73) | none |
| No internet at that moment | dropped, not sent later |

| `page` | Address after the language |
|--------|----------------------------|
| `home` | nothing |
| `test` | `/test` and everything below it |
| `deck` | `/b1/cards/` and a deck |
| `lesson` | `/b1/lessons/` and a lesson |
| `b1` | `/b1`, `/b1/lessons`, `/b1/mixed`, `/b1/game` |
| `other` | everything else, for example `/progress` and `/about` |

Only the form of the address decides, so `root.tsx` needs no list of decks or lessons. An address with an unknown deck counts as `deck`, which is accepted as rare.

- **`installed`** is `true` if `matchMedia("(display-mode: standalone)")` matches or `navigator.standalone` is `true` (iPhone).
- **Order:** `tip_opened` can be sent before it, because React runs the effects of a page before those of `root.tsx`. No metric uses the order of the two.
- **Never send** the address, the deck or lesson, where the user came from, the browser, the device, the screen, the place, the time, or whether the user is new. No decision needs the technical ones, and "new or returning" would describe the saved history of the user.

### `progress_exported` and `progress_imported` (M4-03, D72)
- **Decision they support:** whether the backup file is enough, or accounts become necessary. If almost nobody saves a file, the backup protects nobody from the loss described in D71, and needs a better place or another solution. `progress_imported` in a visit with `installed = true` shows that people take their progress into the installed app.

| Situation | Event |
|-----------|-------|
| The share sheet reports success, or the download starts | one `progress_exported` |
| User closes the share sheet | none |
| Sharing fails and the download starts instead | one `progress_exported` |
| File chosen, but it is broken, foreign, too large, or from a newer version | none |
| The question before replacing is shown, or cancelled | none |
| The progress was loaded and saved | one `progress_imported` |
| The progress was loaded, but could not be saved | none, because the next page load would not have it |
| Undo, also after loading | none |

- **Never send** the name, size, date, or content of the file, or any number from the question before replacing.
- **Limit:** a started download can still fail or be deleted, so `progress_exported` counts attempts to save, not safe copies.

### Retired before it was built: `pwa_installed`
The browser event behind it exists only in some browsers and never on iPhones, so it would mostly count Android and desktop. `installed` in `visit_started` works on both, and shows whether people really use the installed app.

## Checklist for the day of activation

Only the human switches analytics on. Nothing of this has been tried with the real project yet.

**Before**
1. The privacy page is filled in and live, and describes the analytics (`docs/legal-facts.md`).
2. PostHog project: region EU; "Discard client IP data" on; session recording, autocapture, heatmaps, and surveys off. Write down how long events are kept.
3. Vercel, only for production: `VITE_ANALYTICS_ENABLED=true` and `VITE_POSTHOG_KEY` (the project key, never a personal one). Then build and upload again, because the values are built into the site.

**Test, on the live site in a normal browser without a blocker**
1. Open the home page: exactly one `visit_started` with `language`, `page = "home"`, `installed = false`.
2. Tap "German" in the menu, start a deck, rate one card: `module_selected`, `flashcard_session_started`, `flashcard_rated`, all with the same `distinct_id`.
3. Reload: a new `visit_started` with another `distinct_id`.
4. Look at every property of one event in PostHog: no IP address, no place, no person profile, and nothing that is not in this plan. If PostHog adds something itself, for example about the browser, decide whether it is acceptable and whether the privacy page says it.
5. Browser tools: the requests go only to `eu.i.posthog.com` and succeed, there is no message about the Content-Security-Policy, no cookie, and nothing new in the storage.
6. Open a preview: no request to PostHog.

If point 4 or 5 fails, switch analytics off again: remove the flag, then build and upload.

**After**
- Set the events that arrived to `verified`. The others follow when they are first seen.
- Write down the day and hour of activation, and leave out the test visits.
- After one week, look only at the number of visits and at whether each event arrives. No conclusions below about 100 visits, or 30 events in a group.
