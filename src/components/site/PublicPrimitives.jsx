import {
  Badge,
  Button,
  Grid,
  Group,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from "@mantine/core";
import { Download, Smartphone } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ANDROID_APP_URL, IOS_APP_URL } from "../../lib/appStores";

function joinClassNames(...values) {
  return values.filter(Boolean).join(" ");
}

export function SurfaceCard({ children, className, tone = "light", ...props }) {
  return (
    <Paper
      withBorder
      radius="32"
      p="xl"
      className={joinClassNames("careemSurfaceCard", `careemSurfaceCard--${tone}`, className)}
      {...props}
    >
      {children}
    </Paper>
  );
}

export function SectionHeader({ eyebrow, title, text, align = "start", className }) {
  return (
    <Stack
      gap="sm"
      align={align}
      className={joinClassNames("careemSectionHeader", className)}
    >
      {eyebrow ? (
        <Badge radius="xl" variant="light" className="careemEyebrowBadge">
          {eyebrow}
        </Badge>
      ) : null}
      <Title order={2} className="careemSectionTitle">
        {title}
      </Title>
      {text ? <Text className="careemSectionText">{text}</Text> : null}
    </Stack>
  );
}

export function HeroBlock({
  eyebrow,
  title,
  description,
  actions,
  sideContent,
  tone = "light",
  className,
}) {
  return (
    <SurfaceCard
      className={joinClassNames("careemHeroBlock", className)}
      tone={tone}
      p={{ base: "xl", md: "3rem" }}
      radius="40"
    >
      <Grid gutter={{ base: "xl", md: 48 }} align="center">
        <Grid.Col span={{ base: 12, lg: sideContent ? 7 : 12 }}>
          <Stack gap="lg" align="flex-start" className="careemHeroCopy">
            {eyebrow ? (
              <Badge radius="xl" variant="light" className="careemHeroBadge">
                {eyebrow}
              </Badge>
            ) : null}
            <Title order={1} className="careemHeroTitle">
              {title}
            </Title>
            <Text className="careemHeroText">{description}</Text>
            {actions ? (
              <Group gap="sm" wrap="wrap" className="careemHeroActions">
                {actions}
              </Group>
            ) : null}
          </Stack>
        </Grid.Col>

        {sideContent ? (
          <Grid.Col span={{ base: 12, lg: 5 }}>
            <div className="careemHeroSide">{sideContent}</div>
          </Grid.Col>
        ) : null}
      </Grid>
    </SurfaceCard>
  );
}

export function StoreButtons({ className, fullWidth = false }) {
  const { t } = useTranslation();

  return (
    <Group
      gap="sm"
      wrap="wrap"
      className={joinClassNames(
        "careemStoreButtons",
        fullWidth ? "careemStoreButtons--stacked" : "",
        className,
      )}
    >
      <Button
        component="a"
        href={IOS_APP_URL}
        radius="xl"
        size="md"
        className="careemPrimaryButton"
        leftSection={<Smartphone size={16} />}
      >
        {t("itemDownload.iosTitle")}
      </Button>
      <Button
        component="a"
        href={ANDROID_APP_URL}
        radius="xl"
        size="md"
        variant="light"
        color="green"
        className="careemSecondaryButton"
        leftSection={<Download size={16} />}
      >
        {t("itemDownload.androidTitle")}
      </Button>
    </Group>
  );
}

export function StoreCards() {
  const { t } = useTranslation();

  const cards = [
    {
      href: IOS_APP_URL,
      title: t("itemDownload.iosTitle"),
      text: t("itemDownload.iosText"),
      icon: <Smartphone size={18} />,
    },
    {
      href: ANDROID_APP_URL,
      title: t("itemDownload.androidTitle"),
      text: t("itemDownload.androidText"),
      icon: <Download size={18} />,
    },
  ];

  return (
    <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="lg">
      {cards.map((card) => (
        <Paper
          key={card.title}
          component="a"
          href={card.href}
          radius="28"
          p="lg"
          withBorder
          className="careemStoreCard"
        >
          <Stack gap="sm">
            <ThemeIcon size={46} radius="xl" variant="light" color="green">
              {card.icon}
            </ThemeIcon>
            <Title order={3} className="careemMiniTitle">
              {card.title}
            </Title>
            <Text className="careemSectionText">{card.text}</Text>
          </Stack>
        </Paper>
      ))}
    </SimpleGrid>
  );
}
