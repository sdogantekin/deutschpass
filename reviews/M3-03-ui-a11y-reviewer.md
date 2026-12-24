# M3-03: UI and accessibility review, round 1

**Verdict: CHANGES_REQUESTED**, because of one blocking finding with a small fix. Everything else is optional.

## How I reviewed

Fresh build of the uncommitted work on `m3-b1-tips`, in my own copy. Playwright (Chromium) with screenshots and axe: the list and the three tips, TR and EN, at 320, 375, 390, 768 and 1280px; dark mode at 375px; 150% and 200% text at 320 and 375px, 200% also at 390 and 1280px. Keyboard, touch, copying with and without clipboard access, forced colors (TR), unknown slug.

Large text was tested in two ways: only the text enlarged (root font size), and a browser font setting of 32px. They behave differently, see findings 1 and 2.

Not tested: a real iPhone or Safari, Firefox, a real screen reader, late loading of scripts.

## Judgement as a designer

- **The trick is what you remember.** The dark box is the strongest thing on the page, stands alone on the first screen, and has only 20 to 25 words. Best one: "Satzbau" in Turkish, because it uses the learner's own language ("tıpkı Türkçedeki gibi").
- **What is read first:** trick, rule title, then the gold words in the examples. The table comes next, the rule text last. That is a good order for a tired reader: title plus examples already teach the rule.
- **Rules can be scanned by title, less by text.** Each text is one block of 4 to 6 lines with three or four statements (finding 3).
- **Length at 375 x 629:** "Satzbau" 4.8 screens, "Verben" 5.8, "Sprechen" 8.8. The first two are fine. "Sprechen" is long, and its most useful part, the 16 ready phrases, starts only at 4.8 screens (finding 4).
- **Not dull:** everyday sentences (Jobcenter, rent, doctor), and the wrong/right pair is clear at once.

## Must fix

### 1. `blocking`: With 200% text, the ready phrases cannot be read (`tip-view.tsx`, `Phrase`)

The copy button keeps its width, so the German sentence gets a column of 91px at 375px, and 36px at 320px in English. Words are cut anywhere: "Ich / kom / me / aus / der / Türke / i und". One phrase is up to 1250px high, and the page grows to 27,000px (52,000px at 320px in English). It happens with both kinds of large text, so also for people who set a larger font in the browser.

Fix: give the text a minimum width, so that the button moves below it. In `Phrase`, replace `min-w-0 flex-1` with `min-w-0 flex-[1_1_9rem]`. The row already wraps.

Tried in the browser: the column becomes 267px (212px at 320px), and the words stay whole. At normal text size, column width and page height do not change at 320, 375, 390 and 1280px.

## Optional

### 2. `suggestion`: Sideways scrolling of the tables with enlarged text (`tip-table.tsx`)

This is the 42px on "Sprechen". It is not only that page. With only the text at 200%:

| Page | 320px | 375px | 390px |
|---|---|---|---|
| satzbau TR / EN | 28 / 82 | 22 / 33 | 7 / 18 |
| verben TR / EN | 42 / 118 | 75 / 79 | 60 / 64 |
| sprechen TR / EN | 84 / 4 | 42 / 0 | 27 / 0 |

(4px of it at 320px is the known header.) At 150% only "Verben" in English at 320px is affected (9px). With a browser font setting of 32px the tables cause none, because the `rem` breakpoints then react.

It does not block: nothing is lost, and tables may scroll in two directions (WCAG 1.4.10). But the whole page should not move. Fix: put the table into `<div className="overflow-x-auto">`, so that only the table moves. Tried: the page no longer moves (4px of the header at 320px), and nothing scrolls at normal size on the two pages I tried at 320px.

Do **not** use `wrap-anywhere` for this: I tried it, and "Te" becomes "T / e" and "beklemek" becomes "bekleme / k".

### 3. `suggestion`: Split the rule texts (content, before tips 02 to 19 are written)

One statement per line is quicker to scan than a block. Worst cases: "Kişi mi, şey mi?" (four ideas in one text) and "Normal cümlede fiil 2. sırada" (three). Smallest way without a new data model: at most two sentences per rule text, and what the table or an example already shows is left out. For example:

- TR now: "Başa ne koyarsan koy, çekimli fiil (kişiye göre değişen fiil) 2. sırada kalır. Başta **ich** yoksa fiilin hemen arkasına geçer. Evet/hayır sorusunda ise fiil en başa gelir."
- TR shorter: "Başa ne koyarsan koy, çekimli fiil (kişiye göre değişen fiil) 2. sırada kalır. Sadece evet/hayır sorusunda en başa gelir."
- EN shorter: "Whatever comes first, the verb that changes with the person stays second. Only in a yes/no question does it come first."

The place of "ich" is still explained under the typical mistake. `content-verifier` should check the new texts.

### 4. `suggestion`: A short way to the phrases on "Sprechen" (`tip-view.tsx`)

For tips with phrases, a link under the trick box that jumps to "Hazır cümleler" / "Ready phrases". Someone who comes back before the exam wants only these. Texts exist already.

### 5. `suggestion`: Mark the whole pattern, not half of it (content)

The gold mark is what people look at, so it should show the pair that the rule teaches.

- "weil, dass, wenn": only the verb is marked. Better: "Ich komme später, [weil] mein Zug Verspätung [hat]." and "[Wenn] das Kind Fieber [hat], [bleibe] ich zu Hause."
- "Fiil ve edat bir pakettir": only the preposition is marked. Better: "Ich [freue mich] [auf] das Wochenende."

### 6. `suggestion`: "+ Akk." is torn apart in the verb table (content or `tip-table.tsx`)

At 320 and 375px several rows end with "+" and "Akk." stands alone below ("warten auf + / Akk."). A non-breaking space between "+" and "Akk." or "Dat." keeps them together. Check first that the word limit of the validation (D54) accepts it.

## Checked and fine

- **Normal text size:** no sideways scrolling at any width, in both languages. axe finds nothing on any page, in light, dark, and after copying.
- **Contrast of the gold mark:** text on it 13.4:1 light, 7.5:1 dark. The mark itself is pale against the card (1.2:1 light, 1.8:1 dark), which is fine because the words are also bold; in forced colors the bold remains. Red and green marks: at least 8.8:1. Translations and table headers: at least 7.1:1. Trick box: at least 8.1:1.
- **Wrong / right:** sign and word, not only color.
- **Tables:** named by the rule title, column and row headers are real headers, the empty corner is a plain cell, reading order is title, text, table, examples.
- **Language:** German sentences, marked words and table cells have `lang="de"`. Umlauts, „ “ and Turkish letters (İ, ı, ş, ğ) are shown correctly.
- **Headings:** h1, then h2 for each part, h3 for the phrase groups and the tips in the list. No level is skipped.
- **Copying:** the button changes to a check mark and "Kopyalandı" for 3 seconds, the status is announced, focus stays, the row does not move. Without clipboard access the sentence is selected and a message appears. The button has the sentence as its description.
- **Focus and targets:** focus goes to the h1 after opening a tip and after "Tüm ipuçları", and stays on the switcher after a language change. All links and buttons in the content of "Sprechen" are at least 44 x 44px; the whole row in the list is a link.
- **Unknown tip:** the normal "not found" page. The independence notice is in the footer, and nothing looks official.

The missing third level in the path, the main button and the done sign are already decided or planned, so I did not count them.

---

# Round 2

**Verdict: APPROVE.** No open finding.

Fresh build of the current work. List and three tips at 320 and 375px, normal and 200% text (only the text enlarged), TR and EN, light and dark: 64 combinations, each with axe (no findings). Keyboard and touch on "Sprechen" and "Verben" in Turkish at 375px. Not tested: a real iPhone or Safari, Firefox, a real screen reader.

| Round 1 | Now |
|---|---|
| 1. Phrases with 200% text (blocking) | Fixed. The column is 267px at 375px (was 91) and 212px at 320px (was 36 in EN). The words stay whole, the button stands below. No change at normal size. |
| 2. Sideways scrolling | Fixed. The page no longer moves, except the known 4px of the header at 320px. Only the table scrolls in its box. |
| 3. Rule texts | Done. At most two sentences each. |
| 4. Jump link | Done. "Hazır cümleler" with an arrow, 132 x 44px, on the first screen at 375 x 629. |
| 5. Whole pattern marked | Done, for example "weil ... hat" and "freue mich auf". |
| 6. "+ Akk." | Done, it stays together. |

- **Keyboard, table:** a tab stop exists only while the table scrolls. It has a visible focus frame and the name of the rule, and the arrow key reaches the end. At normal size the stop is gone.
- **Keyboard and touch, jump link:** the heading of the phrases comes to the top and gets the focus, the next Tab is the first "Kopyala". Same with 200% text.
- **Path:** "Ana sayfa › Deutsch B1 › İpuçları" fits in one line at 320px in both languages. With 200% text it takes two or three lines, without cutting. It is on the first screen, so the link at the bottom is not missed; the end of the page gets its main action in M3-04.
- **Length at 375px (TR):** "Satzbau" 2845px (was 3009), "Verben" 3456px (was 3620), "Sprechen" 5472px (was 5556). With the jump link, the length of "Sprechen" is fine.
