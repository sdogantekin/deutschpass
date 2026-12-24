import { useEffect } from "react";
import { useLocation, useParams, type MetaArgs } from "react-router";
import { track } from "../analytics";
import { findTip } from "../b1/tips";
import { NotFoundMessage } from "../components/not-found-message";
import { TipView } from "../components/tip-view";
import { languageFromPath } from "../i18n/language";
import { pageMeta } from "../lib/page-meta";

export function meta({ location, params }: MetaArgs) {
  const tip = findTip(params.slug);
  if (!tip) return pageMeta(location.pathname, "notFound");
  const language = languageFromPath(location.pathname) ?? "en";
  return pageMeta(location.pathname, "tip", {
    tip: tip.title[language],
    description: tip.description[language],
  });
}

// Outside the component, because a language switch mounts the page again.
const openedInThisVisit = new Set<string>();

export default function B1Tip() {
  const tip = findTip(useParams().slug);
  const language = languageFromPath(useLocation().pathname) ?? "en";
  const slug = tip?.slug;

  useEffect(() => {
    if (!slug || openedInThisVisit.has(slug)) return;
    openedInThisVisit.add(slug);
    track("tip_opened", { slug });
  }, [slug]);

  if (!tip) return <NotFoundMessage />;

  // With a key, because "Copied" belongs to one tip.
  return <TipView key={tip.slug} tip={tip} language={language} />;
}
