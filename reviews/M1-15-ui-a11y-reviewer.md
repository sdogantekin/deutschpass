# M1-15 UI and accessibility review (round 1)

Verdict: `APPROVE`

No blocking findings. Eight suggestions. Findings 1 to 4 are the ones worth fixing before the commit.

## How reviewed

Headless Chromium already installed on this Mac, against the production build of the frozen copy, plus a read of the source.

- `/tr/test/practice` and `/en/test/practice`, light and dark, measured at 320, 375, 768 and 1280px: the start screen, a session with gen-021, gen-075, gen-130, gen-161 and gen-268, and the summary. I looked at screenshots of a selection, mostly at 375px.
- At 375px: all empty lists, no state chosen, a session by keyboard, skipping, going back, bookmarking, ending early, reload, language switch, state change during a session, "German only", hover, and forced colors. 200% text (root font size doubled) at 375 and 1280px.
- Study mode at 320, 375 and 1280px for regressions.

## Passed

- **Layout:** no horizontal scroll at normal text size, no console errors, and all controls in the main area are at least 44px high.
- **Right and wrong without color:** check mark or cross, the words "Your answer is correct", "Your answer is wrong" and "Correct answer", and bold text. Clear in forced colors too. The new red is at least 6.4:1 in light and 7.6:1 in dark mode.
- **Feedback for screen readers:** moving focus to the feedback line is enough, and a live region on top would risk reading it twice. The line is always on screen after answering, and the next Tab goes to the bookmark, then Next. With the keyboard it also gets the visible focus outline.
- **Before answering:** nothing gives the solution away. The answers are real buttons with a clear border and a 3px focus outline.
- **"Next" without an answer:** fine as it is. Skipping needs no warning, one can go back and answer, and the summary counts skipped questions.
- **Movement:** Next, Previous, Start, End and New practice all move focus to the right heading. A language switch keeps the session.
- **Empty lists:** each text gives the reason, and most also say what to do.
- **Study mode:** no regressions. At 375px the question now starts at 411px (TR) instead of 551px, "Go to question" works, and the enlarged picture shows one full ballot paper.

## Findings

1. `suggestion`: `practice-start.tsx`, the author's question. At 375px, Start is at 1109px (TR) and 1137px (EN). **Recommendation: keep the order, and make the count and the Start button one bar that sticks to the bottom of the screen.** Put the `role="status"` element and the button in one wrapper with `bg-page border-t border-line py-3 [@media(min-height:30rem)]:sticky bottom-0`, without the `mt-6`. The defaults then need one tap, nothing is hidden, and the count changes in view. The height condition is meant to switch the bar off on low screens and with very large browser text. Also set a `scroll-padding-bottom` for this page, so that the bar does not cover a focused option. I tried this in the browser at 375x667 and 375x553, with `scroll-padding-bottom: 9rem`: Start was visible at once, and no option reached with Tab was covered. The bar was 137px high, and 165px without a state. Not tried with large text.
2. `suggestion`: `practice.tsx`, feedback text. "Doğru. Doğru cevap: Bild 1" and "Correct. Correct answer: Bild 1" sound like a stutter, and repeat what the user has just chosen. Fix: when right, only "Cevabın doğru." / "Your answer is correct." When wrong, "Cevabın yanlış. Doğru cevap: ..." / "Your answer is wrong. Correct answer: ..."
3. `suggestion`: `practice-start.tsx`. **"New practice" resets all options.** After a session with "Bookmarked" and "As in the catalog", the start screen is back to the defaults, so someone who repeats wrong answers must choose again each time. Fix: move the `useState` for the options up into `Practice`, which stays on the page.
4. `suggestion`: `radio-group.tsx`. With 200% text at 375px, the Turkish start screen scrolls sideways by 29px, because "cevaplamadıklarım" does not fit. Fix: `min-w-0` on the `fieldset`, and `min-w-0 wrap-anywhere` on the `label`. I tried this and the scrolling was gone.
5. `suggestion`: `tr.json` and `en.json`, start screen options.
   - The Turkish options mix "I" and "you": "eyaletinin soruları" next to "Kaydettiklerim". Fix, for a consistent "sen": "Henüz cevaplamadıkların", "Yanlış cevapladıkların", "Kaydettiklerin".
   - "Genel sorular ve eyaletin" and "General and your state" sound cut off. Fix: "Genel sorular ve eyaletinin soruları" and "General questions and questions about your state".
6. `suggestion`: `bookmark-toggle.tsx`. The checkbox is easy to find, right above Previous and Next. But the label does not say what it is for, and in Turkish "Bu soruyu kaydet" right below the answers can sound like a step needed to save the answer. Fix: "Bu soruyu sonra tekrar etmek için kaydet" / "Bookmark this question to review it later".
7. `suggestion`: `question-view.tsx`, answers with a mouse. On hover only the border gets slightly darker, and the cursor stays an arrow, so the answers hardly react. Fix: `cursor-pointer hover:border-link`.
8. `suggestion`: `practice.tsx`, link "Change your state or the language of the questions" during a session. It invites a state change, but that ends the session without a word and shows the start screen. The answers themselves are saved. Fix: during a session, call the link "Change the language of the questions" / "Soruların dilini değiştir".

The rest of the Turkish and English UI text reads naturally.

## Not checked

- A real screen reader. That the feedback line is read out is an expectation from the focus move, not something I heard. Please try it once with VoiceOver on an iPhone, where focus moves are less reliable.
- Safari, Firefox, Windows, and a physical phone. The sticky bar from finding 1 needs a look in iOS Safari, whose toolbar changes the screen height.
- The text size settings of iOS and Android. Doubling the root font size only imitates them.
- A full session with 310 questions, and most of the other questions.

# Round 2

Verdict: `APPROVE`

All eight suggestions are resolved. No new findings that need a change.

Checked only what changed, in the same headless Chromium, against the new frozen build, in TR and EN. The keyboard and size checks ran in light mode. I looked at screenshots in both themes.

- **Sticky bar:** 73px high, with the count on the left and Start on the right. At 320x568, 375x553, 375x667 and 1280x800, Start is on screen at once, with and without a state. At 667x375 the bar is not sticky and sits after the options, as intended.
- **Keyboard:** with Tab, Shift+Tab and the arrow keys, no focused option was covered by the bar at any of these sizes, or at 768x1024.
- **Empty lists:** the bar shows the reason instead of the count, one or two lines at 375px, in both themes. The option behind it can still be reached.
- **200% text:** no sideways scroll at 375 or 1280px. This time I set the browser's own default font size to 32px, which is closer to the real setting. At 375x667, 375x812 and 1280x800 the bar is then not sticky, so it does not take space from the options. The older method, which only enlarges the page's root font, keeps the bar sticky, and there one option was covered by 17px. That case is artificial.
- **Feedback:** "Cevabın doğru." / "Your answer is correct." alone when right, with the correct answer added only when wrong. Focus still moves to the line, and the line is on screen.
- **Texts:** the options use "sen" throughout, and "Genel sorular ve eyalet soruları" / "General and state questions" read well. The bookmark label says what it is for. It takes two lines at 375px, which is fine.
- **Hover:** a thick border and a hand cursor, clear in both themes, and different from right, wrong and focus.
- **Link in a session:** names only the language, in both languages.
- **"New practice":** keeps the last options, and focus goes to the heading.
- **Double click on "Next":** from question 2 it goes to question 3, answers nothing, and does not open the picture. Focus then lands on the button under the pointer instead of the heading, which is harmless.

Still not checked: a real screen reader, iOS Safari (the bar together with Safari's own toolbar, and its text size setting), Firefox, Windows, and a physical phone.
