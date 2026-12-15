import { Anchor, Box, Container, Divider, Group, Text } from "@mantine/core";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
export default function Footer() {
 const {t}=useTranslation();
 return <Box component="footer" mt="xl"><Divider/><Container size="lg" py="xl"><Group justify="space-between"><Text fw={800}>SawaSwap</Text><Group>{[["support","support"],["privacy","privacy"],["terms","terms"],["delete-account","deleteAccount"]].map(([url,key])=><Anchor key={url} component={Link} to={"/"+url} c="dimmed" size="sm">{t("nav."+key)}</Anchor>)}</Group></Group></Container></Box>;
}