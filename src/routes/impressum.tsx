import type { MetaArgs } from "react-router";
import { PageHeading } from "../components/page-heading";
import { useT } from "../i18n";
import { pageMeta } from "../lib/page-meta";

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "impressum");
}

export default function Impressum() {
  const t = useT();

  return <PageHeading>{t("pages.impressum.heading")}</PageHeading>;
}
