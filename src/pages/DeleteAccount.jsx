import { useTranslation } from "react-i18next";
import { Button, Container, List, SimpleGrid, Stack, Text, ThemeIcon, Title } from "@mantine/core";
import { Mail, ShieldCheck, Trash2 } from "lucide-react";
import { HeroBlock, SectionHeader, SurfaceCard } from "../components/site/PublicPrimitives";

export default function DeleteAccount() {
  const { t } = useTranslation();
  const items = t("deleteAccount.items", { returnObjects: true });

  return (
    <main className="careemPageWrap">
      <Container size="xl">
        <Stack gap="xl" className="careemPageStack">
          <HeroBlock
            eyebrow={t("deleteAccount.badge")}
            title={t("deleteAccount.title")}
            description={t("deleteAccount.intro")}
            actions={
              <Button
                component="a"
                href="mailto:support@sawaswap.com?subject=Delete%20my%20SawaSwap%20account"
                radius="xl"
                className="careemPrimaryButton"
                leftSection={<Mail size={16} />}
              >
                support@sawaswap.com
              </Button>
            }
            sideContent={
              <SurfaceCard>
                <Stack gap="md">
                  <ThemeIcon size={56} radius="xl" color="green" variant="light">
                    <Trash2 size={24} />
                  </ThemeIcon>
                  <Text className="careemSectionText">{t("deleteAccount.inAppOption")}</Text>
                </Stack>
              </SurfaceCard>
            }
          />

          <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
            <SurfaceCard>
              <Stack gap="md">
                <SectionHeader
                  eyebrow={t("deleteAccount.subjectLabel")}
                  title={t("deleteAccount.subjectValue")}
                  text={t("deleteAccount.emailInstruction")}
                />
                <Text className="careemPillNote">{t("deleteAccount.includeValue")}</Text>
              </Stack>
            </SurfaceCard>

            <SurfaceCard tone="dark">
              <Stack gap="md">
                <SectionHeader
                  eyebrow={t("deleteAccount.retentionTitle")}
                  title={t("deleteAccount.deletedTitle")}
                  text={t("deleteAccount.retentionBody")}
                />
              </Stack>
            </SurfaceCard>
          </SimpleGrid>

          <SurfaceCard>
            <SectionHeader
              eyebrow={t("deleteAccount.deletedTitle")}
              title={t("deleteAccount.deletedTitle")}
              text={t("deleteAccount.retentionBody")}
            />
            <List
              mt="xl"
              spacing="sm"
              icon={
                <ThemeIcon size={24} radius="xl" color="green" variant="light">
                  <ShieldCheck size={14} />
                </ThemeIcon>
              }
              className="careemDeleteList"
            >
              {items.map((item) => (
                <List.Item key={item}>{item}</List.Item>
              ))}
            </List>
          </SurfaceCard>
        </Stack>
      </Container>
    </main>
  );
}
