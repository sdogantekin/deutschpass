# M1-23 UI and accessibility review: step buttons always in view

Verdict: `APPROVE`

No blocking findings. On an iPhone 12 mini sized screen, "Previous" and "Next" are in view in all three modes without scrolling, on arrival and after every step.

## How reviewed

Finished build of the frozen copy on my own local server, in Playwright WebKit (temporary install in the scratchpad) with touch at phone sizes. Chromium was used in addition for text size settings. TR and EN, light and dark, at 375x629, 375x550, 320x568 and 1280x800. The test questions included the longest ones and two picture questions.

## Results

| Check | Result |
|---|---|
| Buttons in view | On arrival and after 5 steps, in all 48 combinations of mode, size, language and theme. No sideways scroll, no console errors. |
| Study mode on arrival | Buttons in view. At 375x629 the question starts at about 400px and fits; its translation is cut by the bar and the answers need scrolling. At 375x550 and 320x568 the question itself is partly cut. After "Next", the question is at the top. |
| Space in the exam | The bottom bar is 73px high. After "Next", the question area is 472px at 375x629, 393px at 375x550 and 411px at 320x568. It grows by about 31px once the page is scrolled. |
| Practice feedback | Always in view above the bar and focused, for right and wrong answers to 7 questions, at all sizes in both languages. This includes the longest correct answer (155 characters, 5 lines at 375px). |
| Keyboard | Forwards and backwards through all modes, sizes and languages: no focused element is covered, and every one has the 3px outline. |
| Picture questions | The picture passes behind the bars. "Enlarge image" and the answers can be reached. At 375x629 the lower part of the picture needs scrolling. |
| Content after the bar | The overview, "Finish exam", "End practice", "Go to question" and the footer with both disclaimers can all be reached. |
| Labels | "Sınavı bitir" and "Finish exam" fit on one line at 320px. Buttons are 48px high. |
| Contrast in the bar | Text at least 6.98:1 in light and 8.37:1 in dark. |
| Fast taps on "Next" | 5 fast taps move 5 questions in every mode and answer nothing. |
| Safari page zoom | Checked as smaller screens (326x547 and 300x503): works. |
| 200% text | With the browser's font size setting, the bar is not sticky on phone sizes and covers nothing. With only the text enlarged, focus and feedback stay visible, but see finding 2. |

## Suggestions

1. `suggestion`: practice, `src/lib/double-click.ts`. **The new "Finish" guard does not stop two fast touch taps.** It relies on `event.detail` being 2. In WebKit with touch, two fast taps each gave `detail` 1, so a double tap on "Next" at the second to last question ended the session before the last question was seen. With a mouse, the guard works. In the exam the same double tap only opens the confirm dialog.
   - The same weakness exists on "Start" in practice, which this change did not touch: the second fast tap answered question 1 in my test (375x629 and 375x550).
   - Playwright touch is not a real iPhone, so please check both on the phone: double tap "Başla", and double tap "Sonraki" at the second to last question. If it happens there, ignore a click on a different action within about 400 ms of the last one (`event.timeStamp`) instead of using `detail`.
2. `suggestion`: exam on arrival, `src/app.css`. **With only the text enlarged to 200%, the timer row covers the upper half of "Previous" and "Next"** until the user scrolls (375x629, 375x550, 320x568). The lower part can still be tapped. Cause: the top bar has `z-index: 10`, the bottom bar has none. Fix: give `.sticky-bar` a higher `z-index`, for example 11.

## Good to know

- In landscape on a phone (812x330) the bar is not sticky, as designed for low screens, so "Next" needs scrolling there.

## Not checked

A real iPhone, Safari with its moving toolbars, the home indicator area, and a real screen reader.
