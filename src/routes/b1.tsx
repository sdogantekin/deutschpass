import type { MetaArgs } from "react-router";
import { PageHeading } from "../components/page-heading";
import { useT } from "../i18n";
import { pageMeta } from "../lib/page-meta";

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "b1");
}

export default function B1() {
  const t = useT();

  return (
    <>
      <PageHeading>{t("pages.b1.heading")}</PageHeading>
      <p className="mt-4 text-lg text-muted">{t("comingSoon")}</p>
    </>
  );
}
