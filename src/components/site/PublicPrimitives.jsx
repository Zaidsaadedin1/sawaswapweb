import { Box as LayoutBox } from "@mantine/core";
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


export function SurfaceCard({ children, tone = "light", ...props }) {
  return (
    <Paper
      withBorder
      radius="lg"
      p="xl"
      bg={tone === "dark" ? "#123e36" : undefined}
      c={tone === "dark" ? "white" : undefined}
      {...props}
    >
      {children}
    </Paper>
  );
}

export function SectionHeader({ eyebrow, title, text, align = "start" }) {
  return (
    <Stack
      gap="sm"
      align={align}

    >
      {eyebrow ? (
        <Badge radius="xl" variant="light">
          {eyebrow}
        </Badge>
      ) : null}
      <Title order={2}>
        {title}
      </Title>
      {text ? <Text>{text}</Text> : null}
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
}) {
  return (
    <SurfaceCard

      tone={tone}
      p={{ base: "xl", md: "3rem" }}
      radius="lg"
    >
      <Grid gutter={{ base: "xl", md: 48 }} align="center">
        <Grid.Col span={{ base: 12, lg: sideContent ? 7 : 12 }}>
          <Stack gap="lg" align="flex-start">
            {eyebrow ? (
              <Badge radius="xl" variant="light">
                {eyebrow}
              </Badge>
            ) : null}
            <Title order={1}>
              {title}
            </Title>
            <Text>{description}</Text>
            {actions ? (
              <Group gap="sm" wrap="wrap">
                {actions}
              </Group>
            ) : null}
          </Stack>
        </Grid.Col>

        {sideContent ? (
          <Grid.Col span={{ base: 12, lg: 5 }}>
            <LayoutBox>{sideContent}</LayoutBox>
          </Grid.Col>
        ) : null}
      </Grid>
    </SurfaceCard>
  );
}

export function StoreButtons() {
  const { t } = useTranslation();

  return (
    <Group
      gap="sm"
      wrap="wrap"
    >
      <Button
        component="a"
        href={IOS_APP_URL}
        radius="xl"
        size="md"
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
        color="teal"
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
          radius="lg"
          p="lg"
          withBorder
        >
          <Stack gap="sm">
            <ThemeIcon size={46} radius="xl" variant="light" color="teal">
              {card.icon}
            </ThemeIcon>
            <Title order={3}>
              {card.title}
            </Title>
            <Text>{card.text}</Text>
          </Stack>
        </Paper>
      ))}
    </SimpleGrid>
  );
}
