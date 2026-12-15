import { Box as LayoutBox } from "@mantine/core";
import { Container, Paper, Stack, Text, ThemeIcon, Title } from "@mantine/core";

export default function StatusPage({ icon, eyebrow, title, text, children }) {
  return (
    <LayoutBox component="main" py="xl">
      <Container size="md">
        <Paper
          withBorder
          radius="lg"
          p={{ base: "xl", md: "2.5rem" }}
        >
          <Stack gap="lg" align="center">
            <ThemeIcon size={70} radius="xl" color="teal" variant="light">
              {icon}
            </ThemeIcon>
            <Text>{eyebrow}</Text>
            <Title order={1} ta="center">
              {title}
            </Title>
            <Text ta="center">
              {text}
            </Text>
            {children}
          </Stack>
        </Paper>
      </Container>
    </LayoutBox>
  );
}
