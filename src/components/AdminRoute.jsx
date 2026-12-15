import { Container, Stack, Title, Text } from "@mantine/core";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAdminAuth } from "../context/useAdminAuth";

function AdminLoadingScreen() {
  const { t } = useTranslation();

  return (
    <Container component="main" size="sm" py={64}>
      <Stack>
        <ShieldAlert size={28} />
        <Title order={2}>{t("admin.route.loadingTitle")}</Title>
        <Text>{t("admin.route.loadingText")}</Text>
      </Stack>
    </Container>
  );
}

export default function AdminRoute() {
  const { t } = useTranslation();
  const location = useLocation();
  const { user, isAdmin, loading, error } = useAdminAuth();

  if (loading) {
    return <AdminLoadingScreen />;
  }

  if (!user) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  if (!isAdmin) {
    return (
      <Container component="main" size="sm" py={64}>
        <Stack>
          <ShieldAlert size={28} />
          <Title order={2}>{t("admin.route.deniedTitle")}</Title>
          <Text>{error || t("admin.route.deniedText")}</Text>
        </Stack>
      </Container>
    );
  }

  return <Outlet />;
}
