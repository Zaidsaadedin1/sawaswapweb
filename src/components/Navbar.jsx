import { Anchor, Box, Burger, Button, Container, Divider, Drawer, Group, Stack, Text } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { locale } from "../lib/locale";

export function LanguageSwitch() {
 const location=useLocation();
 const other=locale==="ar"?"en":"ar";
 const url="/"+other+(location.pathname==="/"?"":location.pathname)+location.search+location.hash;
 return <Button component="a" href={url} lang={other} variant="subtle">{other==="ar"?"العربية":"English"}</Button>;
}

export default function Navbar({ onToggleColorScheme }) {
  const { t } = useTranslation();
  const location = useLocation();
  const [opened, { open, close }] = useDisclosure(false);
  const links = [["/items","items"],["/how-it-works","howItWorks"],["/about","about"],["/support","support"]].map(([to,key]) =>
    <Anchor component={Link} key={to} to={to} c="inherit" fw={600} onClick={close} aria-current={location.pathname === to ? "page" : undefined}>{t("nav."+key)}</Anchor>);
  return <Box component="header"><Container size="lg" py="md"><Group justify="space-between">
    <Anchor component={Link} to="/" underline="never"><Text fw={900} size="xl" c="teal.7" dir="ltr">SawaSwap</Text></Anchor>
    <Group component="nav" gap="xl" visibleFrom="md">{links}</Group>
    <Group gap="xs"><LanguageSwitch/>
    <Button variant="light" onClick={onToggleColorScheme} visibleFrom="sm">{t("topBar.themeLabel")}</Button>
    <Burger hiddenFrom="md" opened={opened} onClick={open} aria-label={t("topBar.openMenu")} /></Group>
  </Group></Container><Divider/><Drawer opened={opened} onClose={close} title="SawaSwap"><Stack>{links}<Button variant="light" onClick={onToggleColorScheme}>{t("topBar.themeLabel")}</Button></Stack></Drawer></Box>;
}