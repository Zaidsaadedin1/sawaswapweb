import { useTranslation } from "react-i18next";
import { Container, Group, SimpleGrid, Stack, Text, ThemeIcon, Title } from "@mantine/core";
import { ArrowRightLeft, BadgeCheck, Camera, Compass, MessageSquareMore } from "lucide-react";
import { HeroBlock, SectionHeader, StoreButtons, SurfaceCard } from "../components/site/PublicPrimitives";

const icons = [BadgeCheck, Camera, Compass, MessageSquareMore];

export default function HowItWorks() {
  const { t } = useTranslation();
  const steps = t("howItWorks.steps", { returnObjects: true });

  return (
    <main className="careemPageWrap">
      <Container size="xl">
        <Stack gap="xl" className="careemPageStack">
          <HeroBlock
            eyebrow={t("howItWorks.badge")}
            title={t("howItWorks.title")}
            description={t("howItWorks.intro")}
            actions={<StoreButtons />}
            sideContent={
              <SurfaceCard>
                <Stack gap="md">
                  <ThemeIcon size={56} radius="xl" color="green" variant="light">
                    <ArrowRightLeft size={24} />
                  </ThemeIcon>
                  <Title order={3} className="careemMiniTitle">
                    {t("howItWorks.summaryTitle")}
                  </Title>
                  <Text className="careemSectionText">{t("howItWorks.summary")}</Text>
                </Stack>
              </SurfaceCard>
            }
          />

          <div>
            <SectionHeader
              eyebrow={t("howItWorks.badge")}
              title={t("howItWorks.title")}
              text={t("howItWorks.intro")}
            />
            <SimpleGrid cols={{ base: 1, md: 2, xl: 4 }} spacing="lg" mt="xl">
              {steps.map((step, index) => {
                const Icon = icons[index] || ArrowRightLeft;

                return (
                  <SurfaceCard key={step.title} className="careemServiceCard">
                    <Stack gap="lg">
                      <Group justify="space-between" align="flex-start">
                        <ThemeIcon size={52} radius="xl" color="green" variant="light">
                          <Icon size={22} />
                        </ThemeIcon>

                      </Group>
                      <Title order={3} className="careemMiniTitle">
                        {step.title}
                      </Title>
                      <Text className="careemSectionText">{step.body}</Text>
                    </Stack>
                  </SurfaceCard>
                );
              })}
            </SimpleGrid>
          </div>

          <SurfaceCard tone="dark">
            <Stack gap="lg">
              <SectionHeader
                eyebrow={t("marketing.inside.badge")}
                title={t("marketing.inside.title")}
                text={t("marketing.inside.text")}
              />
              <StoreButtons />
            </Stack>
          </SurfaceCard>
        </Stack>
      </Container>
    </main>
  );
}
