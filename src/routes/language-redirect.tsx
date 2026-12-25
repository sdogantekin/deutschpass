import { useEffect } from "react";
import { useLocation, useNavigate, type MetaArgs } from "react-router";
import { BilingualPage } from "../components/bilingual-page";
import { detectLanguage, readSavedLanguage } from "../i18n/language";
import { pageMeta } from "../lib/page-meta";

export function meta({ location }: MetaArgs) {
  return pageMeta(location.pathname, "languageRedirect");
}

export default function LanguageRedirect() {
  const navigate = useNavigate();
  const { search } = useLocation();

  useEffect(() => {
    const language = detectLanguage(readSavedLanguage(), search, navigator.language);
    void navigate(`/${language}`, { replace: true });
  }, [navigate, search]);

  return <BilingualPage page="languageRedirect" />;
}
