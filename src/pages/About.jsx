import { useTranslation } from "react-i18next";
import { Container, Group, List, SimpleGrid, Stack, Text, ThemeIcon, Title } from "@mantine/core";
import { ArrowRightLeft, HeartHandshake, MessageCircle, ShieldCheck, Sparkles } from "lucide-react";
import { HeroBlock, SectionHeader, StoreButtons, SurfaceCard } from "../components/site/PublicPrimitives";

const supportIcons = [ArrowRightLeft, MessageCircle, HeartHandshake, ShieldCheck];

export default function About() {
  const { t } = useTranslation();
  const items = t("about.whatItems", { returnObjects: true });

  return (
    <main className="careemPageWrap careemInfoPage">
      <Container size="xl">
        <Stack gap="xl" className="careemPageStack">
          <HeroBlock
            eyebrow={t("about.badge")}
            title={t("about.title")}
            description={t("about.intro")}
            actions={<StoreButtons />}
            sideContent={
              <SurfaceCard>
                <Stack gap="md">
                  <ThemeIcon size={56} radius="xl" color="green" variant="light">
                    <ShieldCheck size={24} />
                  </ThemeIcon>
                  <Title order={3} className="careemMiniTitle">
                    {t("about.safetyTitle")}
                  </Title>
                  <Text className="careemSectionText">{t("about.safety")}</Text>
                </Stack>
              </SurfaceCard>
            }
          />

          <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
            <SurfaceCard>
              <Stack gap="md">
                <ThemeIcon size={56} radius="xl" color="green" variant="light">
                  <Sparkles size={24} />
                </ThemeIcon>
                <Title order={2} className="careemSectionTitle">
                  {t("about.missionTitle")}
                </Title>
                <Text className="careemSectionText">{t("about.mission")}</Text>
              </Stack>
            </SurfaceCard>

            <SurfaceCard tone="dark">
              <Stack gap="md">
                <ThemeIcon size={56} radius="xl" color="green" variant="light">
                  <HeartHandshake size={24} />
                </ThemeIcon>
                <Title order={2} className="careemSectionTitle">
                  {t("about.communityTitle")}
                </Title>
                <Text className="careemSectionText">{t("about.community")}</Text>
              </Stack>
            </SurfaceCard>
          </SimpleGrid>

          <SurfaceCard>
            <SectionHeader
              eyebrow={t("about.badge")}
              title={t("about.whatTitle")}
              text={t("support.text")}
            />
            <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg" mt="xl">
              {items.map((item, index) => {
                const Icon = supportIcons[index % supportIcons.length];

                return (
                  <SurfaceCard key={item}>
                    <Group align="flex-start" wrap="nowrap">
                      <ThemeIcon size={44} radius="xl" color="green" variant="light">
                        <Icon size={18} />
                      </ThemeIcon>
                      <Text className="careemSectionText">{item}</Text>
                    </Group>
                  </SurfaceCard>
                );
              })}
            </SimpleGrid>
          </SurfaceCard>

          <SurfaceCard className="careemDownloadBand">
            <Stack gap="lg">
              <SectionHeader
                eyebrow={t("marketing.downloadBand.badge")}
                title={t("marketing.downloadBand.title")}
                text={t("marketing.downloadBand.text")}
              />
              <List
                spacing="sm"
                icon={
                  <ThemeIcon size={24} radius="xl" color="green" variant="white">
                    <ShieldCheck size={14} />
                  </ThemeIcon>
                }
                className="careemDetailList"
              >
                <List.Item>{t("marketing.companyChecks.one")}</List.Item>
                <List.Item>{t("marketing.companyChecks.two")}</List.Item>
              </List>
              <StoreButtons />
            </Stack>
          </SurfaceCard>
        </Stack>
      </Container>
    </main>
  );
}
