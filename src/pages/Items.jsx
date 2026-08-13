import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import {
  Alert,
  Button,
  Center,
  Container,
  Group,
  Loader,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
} from "@mantine/core";
import { CircleAlert } from "lucide-react";
import heroSwipe from "../assets/home/hero-swipe.png";
import { fetchPublicItems } from "../lib/publicItems";
import PublicItemCard from "../components/site/PublicItemCard";
import { HeroBlock, SurfaceCard } from "../components/site/PublicPrimitives";

function LoadingGrid() {
  return (
    <SimpleGrid cols={{ base: 1, md: 2, xl: 3 }} spacing="lg">
      {Array.from({ length: 6 }).map((_, index) => (
        <SurfaceCard key={index}>
          <Stack gap="md">
            <Skeleton height={240} radius="xl" />
            <Skeleton height={18} width="50%" radius="xl" />
            <Skeleton height={32} radius="xl" />
            <Skeleton height={14} radius="xl" />
            <Skeleton height={14} width="85%" radius="xl" />
            <Skeleton height={42} radius="xl" />
          </Stack>
        </SurfaceCard>
      ))}
    </SimpleGrid>
  );
}

export default function Items() {
  const { t } = useTranslation();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isConfigured, setIsConfigured] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadItems() {
      setLoading(true);
      setError("");

      try {
        const result = await fetchPublicItems();

        if (!cancelled) {
          setItems(result.items);
          setIsConfigured(result.isConfigured);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError.message || t("itemsPage.error"));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadItems();

    return () => {
      cancelled = true;
    };
  }, [t]);

  return (
    <main className="careemPageWrap">
      <Container size="xl">
        <Stack gap="xl" className="careemPageStack">
          <HeroBlock
            eyebrow={t("itemsPage.badge")}
            title={t("itemsPage.title")}
            description={t("itemsPage.text")}
            actions={
              <div className="careemPillNote">
                {loading ? t("itemsPage.loading") : t("itemsPage.swipeHint", { count: items.length })}
              </div>
            }
            sideContent={
              <div className="careemHeroMock">
                <img src={heroSwipe} alt="SawaSwap listings" />
              </div>
            }
          />

          {!isConfigured ? (
            <Alert radius="xl" color="yellow" title={t("itemsPage.notConfigured")}>
              {t("itemsPage.notConfigured")}
            </Alert>
          ) : null}

          {error ? (
            <Alert radius="xl" color="red" icon={<CircleAlert size={18} />} title={t("itemsPage.error")}>
              {error}
            </Alert>
          ) : null}

          {loading ? <LoadingGrid /> : null}

          {!loading && isConfigured && !error && items.length === 0 ? (
            <SurfaceCard>
              <Center py="xl">
                <Stack align="center" gap="sm">
                  <Loader color="green" />
                  <Text className="careemSectionText">{t("itemsPage.empty")}</Text>
                </Stack>
              </Center>
            </SurfaceCard>
          ) : null}

          {!loading && isConfigured && !error && items.length > 0 ? (
            <>
              <Group justify="space-between" align="flex-end">
                <Stack gap={6}>
                  <Text className="careemPillNote">{t("itemsPage.stackBadge")}</Text>
                  <Text className="careemSectionText">{t("itemsPage.stackText")}</Text>
                </Stack>
                <Button component={Link} to="/install" radius="xl" className="careemPrimaryButton">
                  {t("itemDownload.downloadNow")}
                </Button>
              </Group>

              <SimpleGrid cols={{ base: 1, md: 2, xl: 3 }} spacing="lg">
                {items.map((item) => (
                  <PublicItemCard key={item.id} item={item} t={t} href={`/items/${item.id}`} compact />
                ))}
              </SimpleGrid>
            </>
          ) : null}
        </Stack>
      </Container>
    </main>
  );
}
