import { Container, Paper, Stack, Text, ThemeIcon, Title } from "@mantine/core";

export default function StatusPage({ icon, eyebrow, title, text, children, className }) {
  return (
    <main className="careemPageWrap">
      <Container size="md" className="careemStatusShell">
        <Paper
          withBorder
          radius="40"
          p={{ base: "xl", md: "2.5rem" }}
          className={`careemSurfaceCard careemCenteredCard ${className || ""}`.trim()}
        >
          <Stack gap="lg" align="center">
            <ThemeIcon size={70} radius="xl" color="green" variant="light">
              {icon}
            </ThemeIcon>
            <Text className="careemPillNote">{eyebrow}</Text>
            <Title order={1} ta="center" className="careemSectionTitle">
              {title}
            </Title>
            <Text className="careemSectionText" ta="center">
              {text}
            </Text>
            {children}
          </Stack>
        </Paper>
      </Container>
    </main>
  );
}
