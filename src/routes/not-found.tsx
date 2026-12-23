import { useLocation, type MetaArgs } from "react-router";
import { BilingualPage } from "../components/bilingual-page";
import { NotFoundMessage } from "../components/not-found-message";
import { languageFromPath } from "../i18n/language";
import { pageMeta } from "../lib/page-meta";

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "notFound");
}

export default function NotFound() {
  const language = languageFromPath(useLocation().pathname);

  return language ? <NotFoundMessage /> : <BilingualPage page="notFound" />;
}
