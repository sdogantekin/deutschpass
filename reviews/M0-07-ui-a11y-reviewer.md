# M0-07 UI and accessibility review (round 1)

Verdict: `APPROVE`

No blocking findings. Four suggestions. The first is a wording choice to settle before the commit.

## How reviewed

Headless Chromium already installed on this Mac, against a build copied outside the repo, plus a read of the source and the prerendered HTML.

- Home, `/about`, `/impressum` and `/datenschutz` in TR and EN, light and dark: measured at 320, 375, 768 and 1280px. I looked at 12 of the full-page screenshots: at 375px, all four pages in TR light and EN dark; at 768px and 1280px, two pages each.
- Not tested: a real screen reader, Safari, Firefox, a physical phone, 200% text size. I did not repeat the focus tests from M0-06.

## Passed

- **Layout:** no horizontal scroll at any width, and links are at least 44px high. TR and EN fit, and characters render correctly. No console errors.
- **Placeholder notice:** hard to miss. It sits directly under the `h1`, in a dashed box in the accent color, fully visible without scrolling at 375x700. Every section repeats a bracketed note, so none of it reads as real legal text. No names, addresses or legal statements are invented.
- **Headings:** one `h1`, then only `h2`, on every page checked.
- **`lang="de"`:** present in the prerendered HTML on "Einbürgerungstest", "Impressum", "Datenschutz" and the "Deutsch" in "telc Deutsch B1", in headings, cards, footer links and About text. "Deutschpass" is not marked, which is right for a brand name. Spaces around the German words are intact.
- **Disclaimers:** both are on About in full-size text under their own heading, and in the footer. On a 375x700 phone that heading is visible without scrolling.
- **Home cards:** "coming soon" is now directly under the title, and the B1 card no longer repeats the exam name.
- **About:** says plainly, in bold, that the modules cannot be used yet.

## Findings

1. `suggestion`: `tr.json`, `legalPlaceholder`. **Use "Bu sayfa henüz hazır değil" and "[Yayından önce doldurulacak]".** "Yer tutucu" is a literal translation of "placeholder" that mostly people in software and design know, so other readers may not understand it. The alternatives are everyday Turkish, and the box text ("Asıl metin henüz eklenmedi...") still says that the real text is missing. The English can stay as it is.
2. `suggestion`: `legal-placeholder.tsx`. The box title looks like a heading but is a plain paragraph, so screen reader users who jump between headings skip the notice. The bracketed notes still warn them. Fix: make the title an `h2`.
3. `suggestion`: About, `notesHeading`. "Please note" and "Bilmen gerekenler" do not say what the section is about. Fix: name it, for example "Independent and unofficial" and "Bağımsız ve resmî olmayan bir platform".
4. `suggestion`: home cards on phones. The B1 text is now one line, so the card's minimum height leaves an empty strip at the bottom at 375px. Cosmetic. Fix, if wanted: apply `min-h-44` only from the `sm` width, where the cards sit side by side.

The rest of the new Turkish reads naturally. I did not judge the legal headings, which the human decides.
