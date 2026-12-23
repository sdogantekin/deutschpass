import { useT } from "../i18n";

/** Stands in for the questions until they are loaded. */
export function CatalogStatus({ status }: { status: "loading" | "error" }) {
  const t = useT();

  if (status === "loading") {
    return <p className="text-muted">{t("catalog.loading")}</p>;
  }
  return (
    <>
      <p>{t("catalog.error")}</p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="mt-3 min-h-11 rounded-xl border-2 border-link px-4 font-bold text-link"
      >
        {t("catalog.reload")}
      </button>
    </>
  );
}
