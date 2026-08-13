import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Anchor,
  Button,
  Container,
  Grid,
  Group,
  Paper,
  Stack,
  Text,
  TextInput,
} from "@mantine/core";
import logo from "../assets/logo-transparent.png";
import { StoreButtons } from "./site/PublicPrimitives";

export default function Footer() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");

  return (
    <footer className="careemFooter">
      <Container size="xl">
        <Paper
          withBorder
          radius="40"
          p={{ base: "xl", md: "2rem" }}
          className="careemFooterPanel"
        >
          <Grid gutter={{ base: "xl", md: 32 }}>
            <Grid.Col span={{ base: 12, md: 5 }}>
              <Stack gap="md">
                <Link to="/" className="careemBrand">
                  <img src={logo} alt="SawaSwap" className="careemBrandLogo" />
                </Link>
                <Text className="careemSectionText">{t("marketing.footer.body")}</Text>
                <StoreButtons />
              </Stack>
            </Grid.Col>

            <Grid.Col span={{ base: 6, md: 2 }}>
              <Stack gap="xs">
                <Text className="careemFooterHeading">{t("marketing.footer.product")}</Text>
                <Anchor component={Link} to="/items">
                  {t("nav.items")}
                </Anchor>
                <Anchor component={Link} to="/how-it-works">
                  {t("nav.howItWorks")}
                </Anchor>
                <Anchor component={Link} to="/about">
                  {t("nav.about")}
                </Anchor>
                <Anchor component={Link} to="/support">
                  {t("nav.support")}
                </Anchor>
              </Stack>
            </Grid.Col>

            <Grid.Col span={{ base: 6, md: 2 }}>
              <Stack gap="xs">
                <Text className="careemFooterHeading">{t("marketing.footer.company")}</Text>
                <Anchor component={Link} to="/privacy">
                  {t("nav.privacy")}
                </Anchor>
                <Anchor component={Link} to="/terms">
                  {t("nav.terms")}
                </Anchor>
                <Anchor component={Link} to="/delete-account">
                  {t("nav.deleteAccount")}
                </Anchor>
                <Anchor href={`mailto:${t("support.email")}`}>{t("support.email")}</Anchor>
              </Stack>
            </Grid.Col>

            <Grid.Col span={{ base: 12, md: 3 }}>
              <Stack gap="sm">
                <Text className="careemFooterHeading">{t("marketing.footer.newsletter")}</Text>
                <Text className="careemSectionText">{t("marketing.footer.newsletterText")}</Text>
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                  }}
                >
                  <Stack gap="sm">
                    <TextInput
                      radius="xl"
                      value={email}
                      onChange={(event) => setEmail(event.currentTarget.value)}
                      placeholder={t("marketing.footer.newsletterPlaceholder")}
                    />
                    <Button radius="xl" className="careemHeaderCta" type="submit">
                      {t("marketing.footer.subscribe")}
                    </Button>
                  </Stack>
                </form>
              </Stack>
            </Grid.Col>
          </Grid>

          <Group justify="space-between" mt="xl" className="careemFooterBottom careemResponsiveSplit">
            <Text className="careemSectionText">{t("footer.text")}</Text>
            <Button component={Link} to="/install" radius="xl" className="careemHeaderCta">
              {t("itemDownload.downloadNow")}
            </Button>
          </Group>
        </Paper>
      </Container>
    </footer>
  );
}
