import { Box as LayoutBox } from "@mantine/core";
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
    <LayoutBox component="main" py="xl">
      <Container size="lg">
        <Stack gap="xl">
          <HeroBlock
            eyebrow={t("support.badge")}
            title={t("support.title")}
            description={t("support.text")}
            actions={
              <Button
                component="a"
                href={`mailto:${t("support.email")}`}
                radius="xl"
              >
                {t("support.email")}
              </Button>
            }
            sideContent={
              <SurfaceCard>
                <Stack gap="md">
                  <Title order={3}>
                    {t("support.deleteAccountLink")}
                  </Title>
                  <Text>{t("support.noreply")}</Text>
                  <Button component={Link} to="/delete-account" radius="xl" variant="light" color="teal">
                    {t("support.deleteAccountLink")}
                  </Button>
                </Stack>
              </SurfaceCard>
            }
          />

          <LayoutBox>
            <SectionHeader
              eyebrow={t("support.badge")}
              title={t("support.title")}
              text={t("support.text")}
            />
            <SimpleGrid cols={{ base: 1, md: 3 }} spacing="lg" mt="xl">
              {supportCards.map((card, index) => {
                const Icon = cards[index] || Mail;

                return (
                  <SurfaceCard key={card.title}>
                    <Stack gap="md">
                      <ThemeIcon size={52} radius="xl" color="teal" variant="light">
                        <Icon size={22} />
                      </ThemeIcon>
                      <Title order={3}>
                        {card.title}
                      </Title>
                      <Text>{card.text}</Text>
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
          </LayoutBox>

          <SurfaceCard tone="dark">
            <Group justify="space-between" align="flex-end" gap="lg">
              <Stack gap="sm">
                <Title order={2}>
                  {t("support.ctaTitle")}
                </Title>
                <Text>
                  {t("support.ctaText")}
                </Text>
              </Stack>
              <Button
                component="a"
                href={`mailto:${t("support.email")}`}
                radius="xl"
              >
                {t("support.ctaButton")}
              </Button>
            </Group>
          </SurfaceCard>
        </Stack>
      </Container>
    </LayoutBox>
  );
}
