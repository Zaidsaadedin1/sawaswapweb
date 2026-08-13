import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Alert,
  Button,
  Group,
  PasswordInput,
  Stack,
} from "@mantine/core";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CircleAlert,
  KeyRound,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";
import { getSupabaseConfig } from "../lib/supabase";
import { isArabicLanguage } from "../lib/isArabicLanguage";
import StatusPage from "../components/site/StatusPage";

function getAuthPageState() {
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const queryParams = new URLSearchParams(window.location.search);
  const linkType = hashParams.get("type") || queryParams.get("type");
  const token = hashParams.get("access_token") || queryParams.get("access_token") || "";

  return {
    mode: linkType === "recovery" ? "recovery" : "verified",
    accessToken: token,
    isConfigured: getSupabaseConfig().isConfigured,
  };
}

export default function Verified() {
  const { t, i18n } = useTranslation();
  const directionalArrow =
    isArabicLanguage(i18n.resolvedLanguage || i18n.language) ? <ArrowLeft size={18} /> : <ArrowRight size={18} />;
  const [{ mode, accessToken, isConfigured }] = useState(getAuthPageState);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [status, setStatus] = useState("idle");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (window.location.hash) {
      const cleanUrl = `${window.location.pathname}${window.location.search}`;
      window.history.replaceState({}, document.title, cleanUrl);
    }
  }, []);

  async function handleResetPassword(event) {
    event.preventDefault();

    if (!accessToken) {
      setStatus("error");
      setErrorMessage(t("passwordReset.errors.invalidLink"));
      return;
    }

    if (!isConfigured) {
      setStatus("error");
      setErrorMessage(t("passwordReset.errors.missingConfig"));
      return;
    }

    if (password.length < 6) {
      setStatus("error");
      setErrorMessage(t("passwordReset.errors.shortPassword"));
      return;
    }

    if (password !== confirmPassword) {
      setStatus("error");
      setErrorMessage(t("passwordReset.errors.mismatch"));
      return;
    }

    setStatus("loading");
    setErrorMessage("");

    try {
      const supabaseConfig = getSupabaseConfig();
      const response = await fetch(`${supabaseConfig.url}/auth/v1/user`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          apikey: supabaseConfig.anonKey,
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ password }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload?.msg || payload?.error_description || payload?.error || "");
      }

      setStatus("success");
      setPassword("");
      setConfirmPassword("");
    } catch (error) {
      setStatus("error");
      setErrorMessage(error.message || t("passwordReset.errors.generic"));
    }
  }

  if (mode === "recovery") {
    return (
      <StatusPage
        icon={<KeyRound size={30} />}
        eyebrow={t("passwordReset.badge")}
        title={t("passwordReset.title")}
        text={t("passwordReset.text")}
      >
        {status === "success" ? (
          <Stack w="100%" gap="md">
            <Alert color="green" radius="xl" icon={<CheckCircle2 size={18} />}>
              {t("passwordReset.success")}
            </Alert>
            <Group justify="center">
              <Button component={Link} to="/" radius="xl" className="careemPrimaryButton" rightSection={directionalArrow}>
                {t("passwordReset.home")}
              </Button>
              <Button component={Link} to="/support" radius="xl" variant="light" color="green">
                {t("passwordReset.support")}
              </Button>
            </Group>
          </Stack>
        ) : (
          <Stack component="form" w="100%" gap="md" onSubmit={handleResetPassword}>
            {status === "error" && errorMessage ? (
              <Alert color="red" radius="xl" icon={<CircleAlert size={18} />}>
                {errorMessage}
              </Alert>
            ) : null}

            <PasswordInput
              radius="xl"
              label={t("passwordReset.passwordLabel")}
              value={password}
              onChange={(event) => setPassword(event.currentTarget.value)}
              placeholder={t("passwordReset.passwordPlaceholder")}
              autoComplete="new-password"
              required
            />
            <PasswordInput
              radius="xl"
              label={t("passwordReset.confirmLabel")}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.currentTarget.value)}
              placeholder={t("passwordReset.confirmPlaceholder")}
              autoComplete="new-password"
              required
            />

            <Group justify="center">
              <Button type="submit" radius="xl" className="careemPrimaryButton" disabled={status === "loading"}>
                {status === "loading" ? (
                  <>
                    <LoaderCircle size={16} className="spin" />
                    {t("passwordReset.submitting")}
                  </>
                ) : (
                  t("passwordReset.submit")
                )}
              </Button>
              <Button component={Link} to="/support" radius="xl" variant="light" color="green">
                {t("passwordReset.support")}
              </Button>
            </Group>
          </Stack>
        )}
      </StatusPage>
    );
  }

  return (
    <StatusPage
      icon={<CheckCircle2 size={30} />}
      eyebrow={t("verified.badge")}
      title={t("verified.title")}
      text={t("verified.text")}
    >
      <Group justify="center">
        <Button component={Link} to="/" radius="xl" className="careemPrimaryButton" rightSection={directionalArrow}>
          {t("verified.home")}
        </Button>
        <Button component={Link} to="/support" radius="xl" variant="light" color="green">
          {t("verified.support")}
        </Button>
      </Group>
    </StatusPage>
  );
}
