import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion } from "framer-motion";
import {
  ActionIcon,
  Anchor,
  Burger,
  Button,
  Container,
  Drawer,
  Group,
  Stack,
} from "@mantine/core";
import {
  Download,
  Globe2,
  MoonStar,
  Sparkles,
  SunMedium,
} from "lucide-react";
import { IOS_APP_URL } from "../lib/appStores";
import logo from "../assets/logo-transparent.png";

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" width="16" height="16">
      <path
        fill="currentColor"
        d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2m0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95zm8.95 1.35a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2M12 6.85A5.15 5.15 0 1 1 6.85 12 5.16 5.16 0 0 1 12 6.85m0 1.8A3.35 3.35 0 1 0 15.35 12 3.35 3.35 0 0 0 12 8.65"
      />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" width="16" height="16">
      <path
        fill="currentColor"
        d="M13.64 22v-8.2h2.75l.41-3.2h-3.16V8.56c0-.93.26-1.56 1.59-1.56H16.6V4.13a18.2 18.2 0 0 0-2-.1c-2 0-3.36 1.2-3.36 3.43v3.14H9v3.2h2.24V22z"
      />
    </svg>
  );
}

const navItems = [
  { key: "home", to: "/" },
  { key: "items", to: "/items" },
  { key: "howItWorks", to: "/how-it-works" },
  { key: "about", to: "/about" },
  { key: "support", to: "/support" },
];

export default function Navbar({ colorScheme, onToggleColorScheme }) {
  const { t, i18n } = useTranslation();
  const [opened, setOpened] = useState(false);
  const [messageIndex, setMessageIndex] = useState(0);
  const isArabic = i18n.language === "ar";
  const orderedNavItems = isArabic ? [...navItems].reverse() : navItems;

  const topBarMessages = [
    t("topBar.messages.one"),
    t("topBar.messages.two"),
    t("topBar.messages.three"),
  ];

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setMessageIndex((current) => (current + 1) % topBarMessages.length);
    }, 2400);

    return () => window.clearInterval(intervalId);
  }, [topBarMessages.length]);

  function toggleLanguage() {
    i18n.changeLanguage(i18n.language === "en" ? "ar" : "en");
  }

  const brandNode = (
    <Link to="/" className="brandLink" onClick={() => setOpened(false)}>
      <img src={logo} alt="SawaSwap" className="brandLogo" />
    </Link>
  );

  const navNode = (
    <nav className="navDesktop">
      {orderedNavItems.map((item) => (
        <NavLink key={item.key} to={item.to} className="navDesktopLink">
          {t(`nav.${item.key}`)}
        </NavLink>
      ))}
    </nav>
  );

  const actionsNode = (
    <Group gap="sm" className="navDesktopActions">
      <Button
        component={Link}
        to="/install"
        radius="xl"
        size="md"
        className="primaryCta"
        leftSection={<Download size={16} />}
        visibleFrom="md"
      >
        {t("itemDownload.downloadNow")}
      </Button>
      <Burger
        opened={opened}
        onClick={() => setOpened((current) => !current)}
        hiddenFrom="md"
        aria-label={opened ? t("topBar.closeMenu") : t("topBar.openMenu")}
        className="navBurger"
      />
    </Group>
  );

  return (
    <>
      <header className="siteHeader">
        <div className="siteRibbon">
          <Container size="xl" className="siteRibbonInner">
            <Group gap="sm" className="ribbonSocials">
              <Anchor
                href="https://www.instagram.com/sawaswap/"
                target="_blank"
                rel="noreferrer"
                className="ribbonIcon"
                aria-label="Instagram"
              >
                <InstagramIcon />
              </Anchor>
              <Anchor
                href="https://www.facebook.com/profile.php?id=61589612847799"
                target="_blank"
                rel="noreferrer"
                className="ribbonIcon"
                aria-label="Facebook"
              >
                <FacebookIcon />
              </Anchor>
            </Group>

            <div className="ribbonTicker" aria-live="polite">
              <AnimatePresence mode="wait">
                <motion.p
                  key={`${i18n.language}-${messageIndex}`}
                  className="ribbonMessage"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -18 }}
                  transition={{ duration: 0.28 }}
                >
                  <Sparkles size={14} />
                  <span>{topBarMessages[messageIndex]}</span>
                </motion.p>
              </AnimatePresence>
            </div>

            <Group gap="xs" className="ribbonActions">
              <ActionIcon
                variant="subtle"
                radius="xl"
                size="lg"
                color="gray"
                onClick={onToggleColorScheme}
                aria-label={t("topBar.themeLabel")}
                className="glassAction"
              >
                {colorScheme === "dark" ? <SunMedium size={16} /> : <MoonStar size={16} />}
              </ActionIcon>
              <Button
                variant="subtle"
                radius="xl"
                leftSection={<Globe2 size={14} />}
                onClick={toggleLanguage}
                className="glassToggle"
              >
                {i18n.language === "en" ? "AR" : "EN"}
              </Button>
            </Group>
          </Container>
        </div>

        <motion.div
          className="navPanel"
          initial={{ opacity: 0, y: -22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        >
          <Container size="xl" className="navPanelInner">
            {brandNode}
            {navNode}
            {actionsNode}
          </Container>
        </motion.div>
      </header>

      <Drawer
        opened={opened}
        onClose={() => setOpened(false)}
        position={i18n.language === "ar" ? "right" : "left"}
        dir={isArabic ? "rtl" : "ltr"}
        title={<img src={logo} alt="SawaSwap" className="drawerLogo" />}
        padding="lg"
        size={{ base: "88%", sm: 420 }}
        classNames={{ content: "mobileDrawer" }}
      >
        <Stack gap="sm" className="mobileDrawerStack">
          {orderedNavItems.map((item) => (
            <Button
              key={item.key}
              component={NavLink}
              to={item.to}
              justify="space-between"
              variant="subtle"
              color="green"
              radius="xl"
              className="mobileNavLink"
              onClick={() => setOpened(false)}
            >
              {t(`nav.${item.key}`)}
            </Button>
          ))}

          <Button
            component="a"
            href={IOS_APP_URL}
            radius="xl"
            size="lg"
            className="primaryCta mobileDrawerCta"
            leftSection={isArabic ? undefined : <Download size={16} />}
            rightSection={isArabic ? <Download size={16} /> : undefined}
          >
            {t("itemDownload.downloadNow")}
          </Button>
        </Stack>
      </Drawer>
    </>
  );
}
