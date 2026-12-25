# M4-04 code review, round 1

Commit 944f4e5 on `m4-launch`, reviewed in a separate copy.

**Verdict: APPROVE**

## Must-fix

None.

## Optional

1. `suggestion`, `scripts/search-files.ts:88`: if the script finds no `index.html` at all, for example after a change of the build output, it passes and writes a sitemap without a single page. A missing `/` also passes, although `x-default` of the start pages leads there. Fix: report a problem if the page `/` is not in the list. That covers both.
2. `suggestion`, `src/lib/page-meta.ts:36`: for `/TR/about`, the app shows the page, and the canonical is `/TR/about` instead of `/tr/about`. The alternates are right. It matters little, because the host should answer such an address with 404. Fix: build the canonical with `switchLanguagePath(pathname, language)` when the path has a language.

## Checked

- **Number of pages:** 113 prerendered pages, not 115: 31 fixed ones, 30 for decks, 52 for lessons. The other two HTML files are `404.html` and `__spa-fallback.html`, both with `noindex`.
- **Canonical, hreflang, `x-default`:** compared with my own list for all 113 pages, all right, and always one of each. Every title and every description is there only once.
- **Sitemap:** valid XML, 105 different pages. Hidden are results, review, My progress, and the mixed deck, in both languages, as in D75.
- **Head before and after hydration, in Chromium:** the same tags on 112 pages. The other one is `/`, which goes on to `/en` or `/tr` at once, as before, and then has the head of that page. No error in the console.
- **Moving inside the app:** `noindex`, canonical, and `og:url` change with the page.
- **Unknown addresses with JavaScript:** `/no-such`, `/tr/no-such`, and an unknown deck have `noindex`, no canonical, and the right title.
- **Build check:** it reads tags, not exact lines, so another order of attributes does no harm. It stops at a wrong canonical, a missing language, and a `404.html` without `noindex` (tried), and passes only in the cases of finding 1.
- **Texts:** all come from the language files, also in the picture. No em dashes. The alt text fits the picture.
- **Footer:** both languages on `/` and the not-found page, each part with its own `lang`, and one footer on all other pages.
- **Gates in my copy:** lint, build, and 1856 tests pass. `validate:content` was not run, because no content changed.

Not tried: the live domain, Vercel, real link previews.
