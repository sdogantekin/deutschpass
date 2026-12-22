# M0-03 UI and accessibility review (round 1)

Verdict: `APPROVE`

No blocking findings. Six suggestions.

## How reviewed

Screenshots and scripted checks, plus a source read. I built a copy outside the repo and served the static output, with `404.html` returned as status 404. The browser was the headless Chromium already installed on this Mac.

- All 12 language pages, `/tr/nope`, `/en/nope` and `/nope`, in light and dark mode, at 375px, 768px and 1280px (screenshots) and 320px (measurements only). I measured every page and looked at a sample of about 20 screenshots.
- `/` and the 404 fallback with JavaScript off, at 375px and 1280px, in both themes.
- Real Tab and Enter key presses on `/tr/test` at 375px, and the accessibility tree of `/tr`.

Not tested: a real screen reader, Safari, Firefox, a physical phone, 200% text size.

## Passed

- **Layout:** no horizontal scroll at any width. All links except the skip link are at least 44px high at every width; the focused skip link is 48px. At 320px the header wraps to two rows and stays usable.
- **Keyboard:** the order is skip link, logo, languages, footer links. Each shows a 3px outline in both themes. The skip link moves focus to `main`. After a language switch, focus stays on the switcher, `<html lang>` and the title change, and `/` then opens the saved language.
- **Contrast against the page:** light: text 16.0, muted 7.0, links 7.1. Dark: text 15.3, muted 8.4, links 10.3. The low-contrast gold dot in light mode (2.2) is decorative and hidden from screen readers.
- **Structure:** one `h1` per page, `h2` per language on bilingual pages, labelled navigation, `lang` on each bilingual section and on the switcher links. The active language is bold and underlined, not only colored.
- **Languages:** TR and EN fit, and ş, ğ, ı, î, ç, ö and ü render correctly. No em dashes in the locale files.
- **Disclaimers and look:** both disclaimers are readable in the footer of every page inside the app shell. The three small dots and warm background do not resemble a government site.
- No console errors or hydration errors.

## Findings

1. `suggestion`: page changes, `src/root.tsx`. After following a footer link, the new page opens at the top but focus stays on the footer link. The app has no code that announces the new page, so screen reader users may not notice the change, and keyboard users must go back up. Fix: after navigation to a different page, move focus to `main` or the `h1`. Skip this on first load and on a language switch, where focus must stay on the switcher (D10). Best done before M1 adds more screens.
2. `suggestion`: German words in TR and EN text, such as "Einbürgerungstest", "Impressum" and "Datenschutz" in headings and footer links. They have no `lang="de"`, so a screen reader may mispronounce them. Fix: wrap the German part in `<span lang="de">`, for example by keeping it in a separate locale key. M1 will need a pattern for German text anyway.
3. `suggestion`: `404.html` without JavaScript. The title is only "Deutschpass", so the tab does not say the page is missing. D10 chose this. Fix, if wanted: use a bilingual not-found title in the root `meta`, after checking that it does not leak into other pages.
4. `suggestion`: `language-switcher.tsx`, Windows high contrast mode. In emulated forced colors, the transparent border of the inactive language becomes visible, so both look underlined and only bold marks the active one. Fix: add the bottom border only to the active link, and use padding on the other to keep the height.
5. `suggestion`: `tr.json`, `footer.translations`. "Bağlayıcı olan tek sürüm resmî Almanca metindir" is correct but reads like a translation. More natural: "Yalnızca resmî Almanca metin bağlayıcıdır." The owner, a native speaker, should decide. The rest of the Turkish reads naturally.
6. `suggestion`: bilingual pages (`/` and URLs without a language). They have no footer, so no disclaimers or legal links. This follows D10, and `/` redirects at once with JavaScript. Before launch (M4), consider adding the independence notice and an Impressum link there.
