import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft, ArrowRight, ArrowRightLeft, Compass, LifeBuoy } from "lucide-react";
import { Button, Group, SimpleGrid, Stack, Text, ThemeIcon, Title } from "@mantine/core";
import StatusPage from "../components/site/StatusPage";
import { SurfaceCard } from "../components/site/PublicPrimitives";
import { isArabicLanguage } from "../lib/isArabicLanguage";

export default function NotFound() {
  const { t, i18n } = useTranslation();
  const directionalArrow =
    isArabicLanguage(i18n.resolvedLanguage || i18n.language) ? <ArrowLeft size={18} /> : <ArrowRight size={18} />;

  useEffect(() => {
    document.title = `${t("notFound.pageTitle")} | SawaSwap`;
  }, [t]);

  const links = [
    { to: "/", label: t("notFound.home"), icon: <ArrowRightLeft size={18} /> },
    { to: "/how-it-works", label: t("notFound.howItWorks"), icon: <Compass size={18} /> },
    { to: "/support", label: t("notFound.support"), icon: <LifeBuoy size={18} /> },
  ];

  return (
    <StatusPage
      icon={<ArrowRightLeft size={30} />}
      eyebrow={t("notFound.badge")}
      title={t("notFound.title")}
      text={t("notFound.text")}
    >
      <Button component={Link} to="/" radius="xl" className="careemPrimaryButton" rightSection={directionalArrow}>
        {t("notFound.cta")}
      </Button>

      <Text className="careemPillNote">{t("notFound.hint")}</Text>

      <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md" w="100%">
        {links.map((link) => (
          <SurfaceCard key={link.to}>
            <Stack gap="sm" align="center">
              <ThemeIcon size={44} radius="xl" color="green" variant="light">
                {link.icon}
              </ThemeIcon>
              <Title order={4} className="careemMiniTitle" ta="center">
                {link.label}
              </Title>
              <Group justify="center">
                <Button component={Link} to={link.to} radius="xl" variant="light" color="green">
                  {link.label}
                </Button>
              </Group>
            </Stack>
          </SurfaceCard>
        ))}
      </SimpleGrid>
    </StatusPage>
  );
}
