import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useDisclosure } from "@mantine/hooks";
import {
  ActionIcon,
  Box,
  Burger,
  Button,
  Container,
  Divider,
  Drawer,
  Group,
  Paper,
  Stack,
  Text,
} from "@mantine/core";
import { Globe2, MoonStar, SunMedium } from "lucide-react";
import logo from "../assets/logo-transparent.png";
import { isArabicLanguage } from "../lib/isArabicLanguage";

const navItems = [
  { key: "home", to: "/" },
  { key: "items", to: "/items" },
  { key: "howItWorks", to: "/how-it-works" },
  { key: "about", to: "/about" },
  { key: "support", to: "/support" },
];

function NavButton({ active, children, className, colorScheme = "light", drawer = false, style, ...props }) {
  const isDark = colorScheme === "dark";
  const drawerStyle =
    drawer && !active
      ? {
        "--button-bg": isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(255, 255, 255, 0.72)",
        "--button-hover": isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(20, 33, 22, 0.06)",
        "--button-color": isDark ? "#effbef" : "var(--careem-ink)",
        "--button-bd": `calc(0.0625rem * var(--mantine-scale)) solid ${isDark ? "rgba(255, 255, 255, 0.08)" : "var(--careem-border)"
          }`,
      }
      : undefined;

  return (
    <Button
      variant={active ? "filled" : "subtle"}
      color={active ? "green" : "dark"}
      radius="xl"
      className={["careemNavButton", className].filter(Boolean).join(" ")}
      data-active={active}
      style={{ ...drawerStyle, ...style }}
      {...props}
    >
      {children}
    </Button>
  );
}

export default function Navbar({ colorScheme, onToggleColorScheme }) {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const [opened, { open, close }] = useDisclosure(false);
  const isArabic = isArabicLanguage(i18n.resolvedLanguage || i18n.language);
  const orderedNavItems = navItems;

  function toggleLanguage() {
    i18n.changeLanguage(isArabic ? "en" : "ar");
  }

  return (
    <>
      <Box component="header" className="careemHeader">
        <Container size="xl">
          <Paper radius="999px" px="lg" className="careemHeaderShell">
            <div className="careemHeaderInner">
              <Link to="/" className="careemBrand">
                <img src={logo} alt="SawaSwap" className="careemBrandLogo" />
              </Link>

              <Group gap="xs" visibleFrom="md" className="careemNavGroup">
                {orderedNavItems.map((item) => (
                  <NavButton
                    key={item.key}
                    component={Link}
                    to={item.to}
                    active={location.pathname === item.to}
                    colorScheme={colorScheme}
                  >
                    {t(`nav.${item.key}`)}
                  </NavButton>
                ))}
              </Group>

              <div className="careemHeaderActions">
                <Group gap="xs" visibleFrom="md">
                  <ActionIcon
                    variant="default"
                    radius="xl"
                    size="lg"
                    onClick={onToggleColorScheme}
                    aria-label={t("topBar.themeLabel")}
                    className="careemActionIcon"
                  >
                    {colorScheme === "dark" ? <SunMedium size={16} /> : <MoonStar size={16} />}
                  </ActionIcon>
                  <ActionIcon
                    variant="default"
                    radius="xl"
                    size="lg"
                    onClick={toggleLanguage}
                    aria-label={t("topBar.languageLabel")}
                    className="careemActionIcon"
                  >
                    <Globe2 size={16} />
                  </ActionIcon>
                  <Button
                    component={Link}
                    to="/install"
                    radius="xl"
                    className="careemHeaderCta"
                  >
                    {t("marketing.secondaryCta")}
                  </Button>
                </Group>

                <Burger
                  opened={opened}
                  onClick={opened ? close : open}
                  hiddenFrom="md"
                  aria-label={t("topBar.openMenu")}
                  className="careemBurger"
                />
              </div>
            </div>
          </Paper>
        </Container>
      </Box>

      <Drawer
        opened={opened}
        onClose={close}
        title={(
          <Link to="/" className="careemBrand careemDrawerBrand" onClick={close}>
            <img src={logo} alt="SawaSwap" className="careemBrandLogo careemDrawerBrandLogo" />
          </Link>
        )}
        padding="lg"
        size="100%"
        classNames={{
          content: "careemDrawer",
          body: "careemDrawerBody",
          header: "careemDrawerHeader",
          title: "careemDrawerTitle",
          close: "careemDrawerClose",
          overlay: "careemDrawerOverlay",
        }}
      >
        <Stack gap="sm" className="careemDrawerStack">
          {orderedNavItems.map((item) => (
            <NavButton
              key={item.key}
              component={Link}
              to={item.to}
              active={location.pathname === item.to}
              colorScheme={colorScheme}
              drawer
              onClick={close}
              fullWidth
              className="careemDrawerLink"
            >
              {t(`nav.${item.key}`)}
            </NavButton>
          ))}

          <Divider my="sm" className="careemDrawerDivider" />

          <Button
            component={Link}
            to="/install"
            radius="xl"
            className="careemHeaderCta careemDrawerCta"
            onClick={close}
            fullWidth
          >
            {t("marketing.secondaryCta")}
          </Button>

          <Group grow className="careemDrawerActions">
            <ActionIcon
              variant="default"
              radius="xl"
              size="xl"
              onClick={onToggleColorScheme}
              aria-label={t("topBar.themeLabel")}
              className="careemActionIcon"
            >
              {colorScheme === "dark" ? <SunMedium size={16} /> : <MoonStar size={16} />}
            </ActionIcon>
            <ActionIcon
              variant="default"
              radius="xl"
              size="xl"
              onClick={toggleLanguage}
              aria-label={t("topBar.languageLabel")}
              className="careemActionIcon"
            >
              <Globe2 size={16} />
            </ActionIcon>
          </Group>
        </Stack>
      </Drawer>
    </>
  );
}
