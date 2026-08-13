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
      radius="32"
      padding={compact ? "lg" : "xl"}
      className="careemItemCard"
      withBorder
    >
      <Card.Section className="careemItemCardMedia">
        {item.image_url ? (
          <Image src={item.image_url} alt={item.title} h={compact ? 220 : 260} fit="cover" />
        ) : (
          <div className="careemItemPlaceholder">
            <ThemeIcon size={54} radius="xl" variant="light" color="green">
              <Sparkles size={22} />
            </ThemeIcon>
          </div>
        )}
      </Card.Section>

      <Stack gap="md" mt="lg">
        <Group gap="xs">
          <Badge radius="xl" variant="light" color="green" leftSection={<Repeat size={12} />}>
            {t(`itemsPage.offerTypes.${offerType}`)}
          </Badge>
          <Badge radius="xl" variant="light" color="gray" leftSection={<PackageCheck size={12} />}>
            {t(`admin.options.${item.status}`, { defaultValue: item.status })}
          </Badge>
        </Group>

        <Stack gap={6}>
          <Title order={compact ? 4 : 3} className="careemMiniTitle">
            {item.title}
          </Title>
          <Text lineClamp={compact ? 3 : 4} className="careemSectionText">
            {item.description || t("itemsPage.noDescription")}
          </Text>
        </Stack>

        <Group justify="space-between" align="center" gap="sm" wrap="wrap" className="careemItemCardFooter">
          <Group gap={8} className="careemItemPrice">
            <BadgeDollarSign size={18} />
            <span>{priceLabel}</span>
          </Group>

          {showAction ? (
            <Button
              component={Link}
              to={href}
              radius="xl"
              variant="light"
              color="green"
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
