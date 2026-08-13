import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Button, Group, Stack } from "@mantine/core";
import { Download, ExternalLink, Smartphone } from "lucide-react";
import {
  ANDROID_APP_URL,
  IOS_APP_URL,
  detectDevicePlatform,
  getStoreUrlForPlatform,
} from "../lib/appStores";
import { StoreCards } from "../components/site/PublicPrimitives";
import StatusPage from "../components/site/StatusPage";

function getRedirectState(platform) {
  if (platform === "ios") return "ios";
  if (platform === "android") return "android";
  return "unknown";
}

export default function InstallApp() {
  const { t } = useTranslation();
  const platform = useMemo(() => {
    if (typeof window === "undefined") return "unknown";
    return detectDevicePlatform(window.navigator.userAgent);
  }, []);
  const redirectUrl = useMemo(() => getStoreUrlForPlatform(platform), [platform]);
  const redirectState = getRedirectState(platform);

  useEffect(() => {
    if (!redirectUrl) return;
    window.location.replace(redirectUrl);
  }, [redirectUrl]);

  return (
    <StatusPage
      icon={<Smartphone size={30} />}
      eyebrow={t("installApp.badge")}
      title={t("installApp.title")}
      text={t(`installApp.states.${redirectState}`)}
    >
      {redirectUrl ? <div className="careemPillNote">{t("installApp.redirecting")}</div> : null}

      <Group justify="center" gap="sm" wrap="wrap" className="careemResponsiveActions">
        <Button
          component="a"
          href={redirectUrl || IOS_APP_URL}
          target="_self"
          radius="xl"
          className="careemPrimaryButton"
          leftSection={<ExternalLink size={16} />}
        >
          {redirectUrl ? t("installApp.openDetectedStore") : t("installApp.openAppStore")}
        </Button>
        <Button
          component="a"
          href={ANDROID_APP_URL}
          target="_self"
          radius="xl"
          variant="light"
          color="green"
          leftSection={<Download size={16} />}
        >
          {t("installApp.openPlayStore")}
        </Button>
      </Group>

      <Stack w="100%">
        <StoreCards />
      </Stack>
    </StatusPage>
  );
}
