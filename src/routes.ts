import {
  index,
  prefix,
  route,
  type RouteConfig,
} from "@react-router/dev/routes";

// Both languages use the same files, so each route needs its own id.
function pages(language: "tr" | "en") {
  return prefix(language, [
    index("routes/home.tsx", { id: `${language}-home` }),
    route("test", "routes/test-layout.tsx", { id: `${language}-test-layout` }, [
      index("routes/test.tsx", { id: `${language}-test` }),
      route("study", "routes/test-study.tsx", { id: `${language}-test-study` }),
      route("practice", "routes/test-practice.tsx", {
        id: `${language}-test-practice`,
      }),
      route("exam", "routes/test-exam.tsx", { id: `${language}-test-exam` }),
      route("results", "routes/test-results.tsx", {
        id: `${language}-test-results`,
      }),
      route("review", "routes/test-review.tsx", {
        id: `${language}-test-review`,
      }),
    ]),
    route("b1", "routes/b1-layout.tsx", { id: `${language}-b1-layout` }, [
      index("routes/b1.tsx", { id: `${language}-b1` }),
      route("cards/:deckId", "routes/b1-deck.tsx", {
        id: `${language}-b1-deck`,
      }),
      route("mixed", "routes/b1-mixed.tsx", { id: `${language}-b1-mixed` }),
      route("game", "routes/b1-game.tsx", { id: `${language}-b1-game` }),
      route("lessons", "routes/b1-tips.tsx", { id: `${language}-b1-tips` }),
      route("lessons/:slug", "routes/b1-tip.tsx", { id: `${language}-b1-tip` }),
      route("texts", "routes/b1-texts.tsx", { id: `${language}-b1-texts` }),
      route("texts/:slug", "routes/b1-text.tsx", { id: `${language}-b1-text` }),
    ]),
    route("progress", "routes/progress.tsx", { id: `${language}-progress` }),
    route("about", "routes/about.tsx", { id: `${language}-about` }),
    route("impressum", "routes/impressum.tsx", { id: `${language}-impressum` }),
    route("datenschutz", "routes/datenschutz.tsx", {
      id: `${language}-datenschutz`,
    }),
    route("*", "routes/not-found.tsx", { id: `${language}-not-found` }),
  ]);
}

export default [
  index("routes/language-redirect.tsx"),
  ...pages("tr"),
  ...pages("en"),
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;
