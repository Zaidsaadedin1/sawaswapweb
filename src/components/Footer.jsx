import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Anchor, Button, Container, Group, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import { ArrowRightLeft, Mail, MapPin, ShieldCheck } from "lucide-react";

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="siteFooter">
      <Container size="xl">
        <motion.div
          className="footerCallout"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.6 }}
        >
          <Stack gap="sm">
            <Group gap="xs" className="footerEyebrow">
              <ShieldCheck size={15} />
              <span>{t("marketing.footer.eyebrow")}</span>
            </Group>
            <Title order={2}>{t("marketing.footer.title")}</Title>
            <Text>{t("marketing.footer.text")}</Text>
          </Stack>

          <Group gap="sm">
            <Button component={Link} to="/items" radius="xl" size="lg" className="primaryCta">
              {t("nav.items")}
            </Button>
            <Button
              component={Link}
              to="/support"
              radius="xl"
              size="lg"
              variant="light"
              className="secondaryCta"
            >
              {t("nav.support")}
            </Button>
          </Group>
        </motion.div>

        <SimpleGrid cols={{ base: 1, md: 3 }} spacing="xl" className="footerGrid">
          <Stack gap="sm">
            <Group gap="sm">
              <div className="brandMark footerBrandMark">
                <ArrowRightLeft size={20} />
              </div>
              <div>
                <Text className="brandTitle">
                  <span>Sawa</span>Swap
                </Text>
                <Text className="brandSubtitle">{t("footer.text")}</Text>
              </div>
            </Group>
            <Text className="footerBody">
              {t("marketing.footer.body")}
            </Text>
          </Stack>

          <Stack gap="xs">
            <Text className="footerListTitle">{t("marketing.footer.explore")}</Text>
            <Anchor component={Link} to="/how-it-works">
              {t("nav.howItWorks")}
            </Anchor>
            <Anchor component={Link} to="/about">
              {t("nav.about")}
            </Anchor>
            <Anchor component={Link} to="/terms">
              {t("nav.terms")}
            </Anchor>
            <Anchor component={Link} to="/privacy">
              {t("nav.privacy")}
            </Anchor>
          </Stack>

          <Stack gap="xs">
            <Text className="footerListTitle">{t("marketing.footer.contact")}</Text>
            <Group gap="xs" className="footerContact">
              <Mail size={15} />
              <Anchor href={`mailto:${t("support.email")}`}>{t("support.email")}</Anchor>
            </Group>
            <Group gap="xs" className="footerContact">
              <MapPin size={15} />
              <Text>{t("support.location")}</Text>
            </Group>
            <Anchor component={Link} to="/delete-account">
              {t("nav.deleteAccount")}
            </Anchor>
          </Stack>
        </SimpleGrid>
      </Container>
    </footer>
  );
}
