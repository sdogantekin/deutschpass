import type { MetaArgs } from "react-router";
import { PageHeading } from "../components/page-heading";
import { useT } from "../i18n";
import { pageMeta } from "../lib/page-meta";

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "about");
}

export default function About() {
  const t = useT();

  return <PageHeading>{t("pages.about.heading")}</PageHeading>;
}
