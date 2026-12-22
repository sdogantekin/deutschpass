import { useT } from "../i18n";

/** Stands in for the legal text, which only the site owner writes (M4). */
export function LegalPlaceholder({ sections }: { sections: string[] }) {
  const t = useT();

  return (
    <>
      <div className="mt-6 rounded-2xl border-2 border-dashed border-link bg-card p-5">
        <h2 className="text-lg font-bold">{t("legalPlaceholder.title")}</h2>
        <p className="mt-2">{t("legalPlaceholder.text")}</p>
      </div>
      {sections.map((section) => (
        <section key={section} className="mt-8">
          <h2 className="text-xl font-bold">{section}</h2>
          <p className="mt-2 text-muted">{t("legalPlaceholder.section")}</p>
        </section>
      ))}
    </>
  );
}
