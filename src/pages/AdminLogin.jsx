import { Alert, Button, PasswordInput, Stack, TextInput, Title, Text, Paper, Container } from "@mantine/core";
import { useEffect, useState } from "react";
import { Shield, ShieldAlert } from "lucide-react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAdminAuth } from "../context/useAdminAuth";

export default function AdminLogin() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn, user, isAdmin, loading, error: authError, supabase } = useAdminAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirectTo = location.state?.from ? location.state.from.pathname + location.state.from.search + location.state.from.hash : "/admin/dashboard";

  useEffect(() => {
    document.title = `${t("admin.login.pageTitle")} | SawaSwap`;
  }, [t]);

  useEffect(() => {
    if (!loading && user && isAdmin) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAdmin, loading, navigate, redirectTo, user]);

  if (!supabase) {
    return (
      <Container component="main" size="xs" py={64}>
        <Paper withBorder p="xl"><Stack>
          <Stack gap="xs" c="teal.7">
            <ShieldAlert size={16} />
            {t("admin.login.missingConfigBadge")}
          </Stack>
          <Title>{t("admin.login.missingConfigTitle")}</Title>
          <Text>{t("admin.login.missingConfigText")}</Text>
        </Stack></Paper>
      </Container>
    );
  }

  if (!loading && user && isAdmin) {
    return <Navigate to={redirectTo} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const result = await signIn(email, password);
      if (result?.session?.user?.id) {
        return;
      }

      throw new Error(t("admin.login.accessCheckError"));
    } catch (signInError) {
      setError(signInError.message || t("admin.login.signInError"));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Container component="main" size="xs" py={64}>
      <Paper withBorder p="xl"><Stack>
        <Stack gap="xs" c="teal.7">
          <Shield size={16} />
          {t("admin.login.restrictedBadge")}
        </Stack>

        <Title>{t("admin.login.title")}</Title>

        {authError ? <Alert color="red">{authError}</Alert> : null}
        {error ? <Alert color="red">{error}</Alert> : null}

        <Stack component="form" onSubmit={handleSubmit}>
          <TextInput label={t("admin.fields.email")}
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={t("admin.login.emailPlaceholder")}
              autoComplete="email"
              required
            />
          

          <PasswordInput label={t("admin.fields.password")}
              
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={t("admin.login.passwordPlaceholder")}
              autoComplete="current-password"
              required
            />
          

          <Button
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? t("admin.login.signingIn") : t("admin.login.submit")}
          </Button>
        </Stack>
      </Stack></Paper>
    </Container>
  );
}
