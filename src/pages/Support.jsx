import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Anchor, Button, Container, Group, SimpleGrid, Stack, Text, ThemeIcon, Title } from "@mantine/core";
import { Mail, MapPin, Send } from "lucide-react";
import { HeroBlock, SectionHeader, SurfaceCard } from "../components/site/PublicPrimitives";

const cards = [Mail, Send, MapPin];

export default function Support() {
  const { t } = useTranslation();

  const supportCards = [
    {
      title: t("support.email"),
      text: t("support.text"),
      href: `mailto:${t("support.email")}`,
      action: t("support.email"),
    },
    {
      title: t("support.noreply"),
      text: t("support.deleteAccountLink"),
      href: "/delete-account",
      action: t("support.deleteAccountLink"),
      internal: true,
    },
    {
      title: t("support.location"),
      text: "SawaSwap",
      href: null,
      action: null,
    },
  ];

  return (
    <main className="careemPageWrap careemInfoPage">
      <Container size="xl">
        <Stack gap="xl" className="careemPageStack">
          <HeroBlock
            eyebrow={t("support.badge")}
            title={t("support.title")}
            description={t("support.text")}
            actions={
              <Button
                component="a"
                href={`mailto:${t("support.email")}`}
                radius="xl"
                className="careemPrimaryButton"
              >
                {t("support.email")}
              </Button>
            }
            sideContent={
              <SurfaceCard>
                <Stack gap="md">
                  <Title order={3} className="careemMiniTitle">
                    {t("support.deleteAccountLink")}
                  </Title>
                  <Text className="careemSectionText">{t("support.noreply")}</Text>
                  <Button component={Link} to="/delete-account" radius="xl" variant="light" color="green">
                    {t("support.deleteAccountLink")}
                  </Button>
                </Stack>
              </SurfaceCard>
            }
          />

          <div>
            <SectionHeader
              eyebrow={t("support.badge")}
              title={t("support.title")}
              text={t("support.text")}
            />
            <SimpleGrid cols={{ base: 1, md: 3 }} spacing="lg" mt="xl">
              {supportCards.map((card, index) => {
                const Icon = cards[index] || Mail;

                return (
                  <SurfaceCard key={card.title} className="careemContactCard">
                    <Stack gap="md">
                      <ThemeIcon size={52} radius="xl" color="green" variant="light">
                        <Icon size={22} />
                      </ThemeIcon>
                      <Title order={3} className="careemMiniTitle">
                        {card.title}
                      </Title>
                      <Text className="careemSectionText">{card.text}</Text>
                      {card.internal ? (
                        <Anchor component={Link} to={card.href} fw={700}>
                          {card.action}
                        </Anchor>
                      ) : card.href ? (
                        <Anchor href={card.href} fw={700}>
                          {card.action}
                        </Anchor>
                      ) : null}
                    </Stack>
                  </SurfaceCard>
                );
              })}
            </SimpleGrid>
          </div>

          <SurfaceCard tone="dark">
            <Group justify="space-between" align="flex-end" gap="lg" className="careemResponsiveSplit">
              <Stack gap="sm">
                <Title order={2} className="careemSectionTitle">
                  {t("support.ctaTitle")}
                </Title>
                <Text className="careemSectionText">
                  {t("support.ctaText")}
                </Text>
              </Stack>
              <Button
                component="a"
                href={`mailto:${t("support.email")}`}
                radius="xl"
                className="careemPrimaryButton"
              >
                {t("support.ctaButton")}
              </Button>
            </Group>
          </SurfaceCard>
        </Stack>
      </Container>
    </main>
  );
}
