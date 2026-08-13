import { useTranslation } from "react-i18next";
import { ShieldCheck } from "lucide-react";
import LegalPage from "../components/site/LegalPage";

export default function Privacy() {
  const { t } = useTranslation();
  const sections = t("privacy.sections", { returnObjects: true });

  return (
    <LegalPage
      badge={t("privacy.badge")}
      title={t("privacy.title")}
      intro={t("privacy.intro")}
      updated={t("privacy.updated")}
      sections={sections}
      icon={<ShieldCheck size={24} />}
    />
  );
}
