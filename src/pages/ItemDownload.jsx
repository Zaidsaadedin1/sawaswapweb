import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";
import { Alert, Button, Container, Grid, Group, Loader, Stack, Text } from "@mantine/core";
import { ArrowLeft, CircleAlert, Download, Smartphone } from "lucide-react";
import { fetchPublicItemById } from "../lib/publicItems";
import { ANDROID_APP_URL, IOS_APP_URL } from "../lib/appStores";
import { isArabicLanguage } from "../lib/isArabicLanguage";
import PublicItemCard from "../components/site/PublicItemCard";
import { HeroBlock, StoreCards, SurfaceCard } from "../components/site/PublicPrimitives";

function handleStoreClick(url, event) {
  if (!url) {
    event.preventDefault();
  }
}

export default function ItemDownload() {
  const { t, i18n } = useTranslation();
  const { itemId } = useParams();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isConfigured, setIsConfigured] = useState(true);
  const isArabic = isArabicLanguage(i18n.resolvedLanguage || i18n.language);

  useEffect(() => {
    let cancelled = false;

    async function loadItem() {
      setLoading(true);
      setError("");

      try {
        const result = await fetchPublicItemById(itemId);

        if (!cancelled) {
          setItem(result.item);
          setIsConfigured(result.isConfigured);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError.message || t("itemDownload.error"));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadItem();

    return () => {
      cancelled = true;
    };
  }, [itemId, t]);

  if (loading) {
    return (
      <main className="careemPageWrap">
        <Container size="xl" className="careemStatusShell">
          <SurfaceCard>
            <Group justify="center" gap="sm">
              <Loader color="green" />
              <Text className="careemSectionText">{t("itemDownload.loading")}</Text>
            </Group>
          </SurfaceCard>
        </Container>
      </main>
    );
  }

  if (!isConfigured || error || !item) {
    return (
      <main className="careemPageWrap">
        <Container size="md" className="careemStatusShell">
          <Alert
            radius="xl"
            color={!isConfigured ? "yellow" : "red"}
            icon={<CircleAlert size={18} />}
            title={!isConfigured ? t("itemDownload.notConfigured") : t("itemDownload.error")}
          >
            {error || (!isConfigured ? t("itemDownload.notConfigured") : t("itemDownload.notFound"))}
            <Group mt="md">
              <Button component={Link} to="/items" radius="xl" variant="light" color="green">
                {t("itemDownload.backToItems")}
              </Button>
            </Group>
          </Alert>
        </Container>
      </main>
    );
  }

  return (
    <main className="careemPageWrap">
      <Container size="xl">
        <Stack gap="xl" className="careemPageStack">
          <Group>
            <Button
              component={Link}
              to="/items"
              variant="subtle"
              className="careemBackButton"
              leftSection={<ArrowLeft size={16} />}
            >
              {t("itemDownload.backToItems")}
            </Button>
          </Group>

          <HeroBlock
            eyebrow={t("itemDownload.badge")}
            title={t("itemDownload.title")}
            description={t("itemDownload.text")}
            sideContent={
              <SurfaceCard>
                <Stack gap="md">
                  <Text className="careemPillNote">
                    {isArabic ? t("itemDownload.androidTitle") : t("itemDownload.iosTitle")}
                  </Text>
                  <StoreCards />
                </Stack>
              </SurfaceCard>
            }
          />

          <Grid gutter="lg" align="stretch">
            <Grid.Col span={{ base: 12, lg: 6 }}>
              <PublicItemCard item={item} t={t} href={`/items/${item.id}`} showAction={false} />
            </Grid.Col>

            <Grid.Col span={{ base: 12, lg: 6 }}>
              <SurfaceCard>
                <Stack gap="lg">
                  <Text className="careemSectionText">{t("itemDownload.text")}</Text>

                  <Button
                    component="a"
                    href={IOS_APP_URL || "#"}
                    radius="xl"
                    className="careemPrimaryButton"
                    leftSection={<Smartphone size={16} />}
                    onClick={(event) => handleStoreClick(IOS_APP_URL, event)}
                  >
                    {IOS_APP_URL ? t("itemDownload.downloadNow") : t("itemDownload.comingSoon")}
                  </Button>

                  <Button
                    component="a"
                    href={ANDROID_APP_URL || "#"}
                    radius="xl"
                    variant="light"
                    color="green"
                    leftSection={<Download size={16} />}
                    onClick={(event) => handleStoreClick(ANDROID_APP_URL, event)}
                  >
                    {ANDROID_APP_URL ? t("itemDownload.downloadNow") : t("itemDownload.comingSoon")}
                  </Button>
                </Stack>
              </SurfaceCard>
            </Grid.Col>
          </Grid>
        </Stack>
      </Container>
    </main>
  );
}
