import { Box as LayoutBox } from "@mantine/core";
import {
  Badge,
  Button,
  Card,
  Group,
  Image,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from "@mantine/core";
import {
  ArrowRight,
  BadgeDollarSign,
  PackageCheck,
  Repeat,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import { formatItemPrice, getDisplayOfferType } from "../../lib/publicItems";

export default function PublicItemCard({ item, t, href, compact = false, showAction = true }) {
  const offerType = getDisplayOfferType(item);
  const priceLabel =
    offerType === "free" ? t("itemsPage.freePrice") : formatItemPrice(item);

  return (
    <Card
      radius="lg"
      padding={compact ? "lg" : "xl"}
      withBorder
    >
      <Card.Section>
        {item.image_url ? (
          <Image src={item.image_url} alt={item.title} h={compact ? 220 : 260} fit="cover" />
        ) : (
          <LayoutBox>
            <ThemeIcon size={54} radius="xl" variant="light" color="teal">
              <Sparkles size={22} />
            </ThemeIcon>
          </LayoutBox>
        )}
      </Card.Section>

      <Stack gap="md" mt="lg">
        <Group gap="xs">
          <Badge radius="xl" variant="light" color="teal" leftSection={<Repeat size={12} />}>
            {t(`itemsPage.offerTypes.${offerType}`)}
          </Badge>
          <Badge radius="xl" variant="light" color="gray" leftSection={<PackageCheck size={12} />}>
            {t(`admin.options.${item.status}`, { defaultValue: item.status })}
          </Badge>
        </Group>

        <Stack gap={6}>
          <Title order={compact ? 4 : 3}>
            {item.title}
          </Title>
          <Text lineClamp={compact ? 3 : 4}>
            {item.description || t("itemsPage.noDescription")}
          </Text>
        </Stack>

        <Group justify="space-between" align="center" gap="sm" wrap="wrap">
          <Group gap={8}>
            <BadgeDollarSign size={18} />
            <LayoutBox component="span">{priceLabel}</LayoutBox>
          </Group>

          {showAction ? (
            <Button
              component={Link}
              to={href}
              radius="xl"
              variant="light"
              color="teal"
              rightSection={<ArrowRight size={16} />}
            >
              {t("itemsPage.viewItem")}
            </Button>
          ) : null}
        </Group>
      </Stack>
    </Card>
  );
}
