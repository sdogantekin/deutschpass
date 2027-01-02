import { useT } from "../i18n";
import { MainLink } from "./main-link";

/** The texts to read and to listen to, on the page German B1. */
export function TextsBox() {
  const t = useT();

  return (
    <section className="rounded-2xl border-2 border-line bg-card p-5 wrap-break-word sm:col-span-2">
      <h2 className="text-xl font-bold">{t("pages.texts.heading")}</h2>
      <p className="mt-1">{t("pages.texts.subtitle")}</p>
      <MainLink to="texts" outlined>
        {t("pages.texts.toList")}
      </MainLink>
    </section>
  );
}
