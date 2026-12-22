import type { MetaArgs } from "react-router";
import { PageHeading } from "../components/page-heading";
import { useT } from "../i18n";
import { pageMeta } from "../lib/page-meta";

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "datenschutz");
}

export default function Datenschutz() {
  const t = useT();

  return <PageHeading>{t("pages.datenschutz.heading")}</PageHeading>;
}
