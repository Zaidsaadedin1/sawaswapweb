import { useTranslation } from "react-i18next";
import { FileText } from "lucide-react";
import LegalPage from "../components/site/LegalPage";

export default function Terms() {
  const { t } = useTranslation();
  const sections = t("terms.sections", { returnObjects: true });

  return (
    <LegalPage
      badge={t("terms.badge")}
      title={t("terms.title")}
      intro={t("terms.intro")}
      updated={t("terms.updated")}
      sections={sections}
      icon={<FileText size={24} />}
    />
  );
}
