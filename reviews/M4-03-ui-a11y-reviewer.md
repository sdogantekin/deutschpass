# M4-03 backup on "My progress": UI and accessibility review, round 1

**Verdict: CHANGES_REQUESTED.** One small must-fix. The rest is clear, short and works well.

## How I reviewed

Own copy and own build of the current tree, offline part switched off in the browser. Chromium with screenshots, measurements, axe and keyboard: TR and EN at 320, 375 and 1280 px, themes mixed, TR sideways (812 x 330), text size of the browser 16, 20, 24 and 32 px.

Not tested: a real iPhone or Safari, the share sheet, the real "Files" app, Firefox, a real screen reader.

## Must-fix

1. **`backup-box.tsx`, the message after "Save" or a wrong file can be out of view.** The box is the last one on the page. Who scrolls only until the button shows sees nothing happen after the tap.
   - Measured with the button just above the menu: at 375 px "Yedeğin hazır" stands at 640 px and the error at 580 px, but the page is visible only down to 576. The same at 320 px, and at 1280 x 800 (804 of 800).
   - The error is the worse case: a wrong file seems to do nothing.
   - Fix: scroll the message into view when it appears (`scrollIntoView({ block: "nearest" })`). The room for the menu is already in `scroll-padding`. The focus can stay on the button. The message after loading does this already.

## Optional

1. **Dialog, "Burada / Bugün" (worth doing).** "Bugün, 140 kelime, 220 soru" can be read as what was done today. Clearer, and just as short: "Bu cihazda / Şu an" and "On this device / Now". "Dosyada / 20 Ara 2026" stays. The question and both buttons can stay too.
2. **Lower menu with enlarged text only**, see below: look at it once in the iPhone simulator.

## Names of the lower menu at 320 px and 200% text

**With the text size of the browser it is not real.** At 24 and 32 px the `rem` in the media queries grows too, the menu moves into the header (2 x 2), and nothing overlaps at 320, 375 or 430 px. A test that sets the font size on `html` does not change the media queries, so the menu stays at the bottom and the names overlap: by 26 px at 320 in TR, 24 at 375, 13 at 430. At 150% it is 4 px, only at 320 in TR.

One open case: a phone that enlarges only the text, without the media queries. With `text-size-adjust: 200%` in Chromium the names overlap too (49 px at 320, 45 at 375). I do not know if the "aA" button of Safari on an iPhone works like this. Please check 200% there in the simulator. If it does, it becomes a real finding for the menu, not for this task.

## Checked and good

- **Understandable without computer knowledge:** "Yedekleme" with two buttons says what it does. In the dialog the numbers side by side make the choice easy, and "Buradaki kalsın" / "Dosyadaki gelsin" answer the question directly. Turkish and English sound natural. No text too many.
- **Safe:** the harmless choice comes first, Esc closes, and "Geri al" stands beside the success message.
- **Empty page:** one quiet link below the two ways to start. It does not compete with them. Loading works at once, without a question.
- **Errors:** both messages are short and say what is wrong. The same file can be chosen again.
- **Undo:** brings the old numbers back, also to the empty page.
- **Focus and screen reader:** the dialog starts at its question and is named by it, Esc returns to "Dosyadan yükle", and after loading and undo the focus is on the message, with "Geri al" as the next stop. Errors and "Yedeğin hazır" are in a status region.
- **Layout:** no sideways scrolling, buttons 48 px high, equal widths. At 320 px and with large text the two sides stand one below the other, and the dialog scrolls to its buttons. All of it is readable up to 32 px text.
- Axe is clean in every state I opened, in light and dark.

# Round 2

**Verdict: APPROVE.** The must-fix is solved, no new points.

Checked again in a fresh own build in Chromium, with the same screens as in round 1.

- **Message after saving or a wrong file:** now always in view. With the button just above the menu it ends 7 px above the menu at 375 and 320 px, and at the edge of the window at 1280 px. The focus stays on the button.
- **Dialog:** "Bu cihazda / Şu an" and "On this device / Now" can no longer be read as today's work. The new question fits in two lines at 375 px. "Buradaki kalsın" still fits it well.
- 320 px, sideways and 32 px text: the dialog scrolls to its buttons, no sideways scrolling. Undo, focus and the empty page work as before.

Not tested: a real iPhone or Safari, the share sheet, a real screen reader. Still open for the menu, not for this task: "aA" at 200% in the iPhone simulator.
