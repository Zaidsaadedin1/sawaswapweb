import { Box as LayoutBox } from "@mantine/core";
import { Accordion, Container, Stack, Text, ThemeIcon, Title } from "@mantine/core";
import { HeroBlock, SurfaceCard } from "./PublicPrimitives";

export default function LegalPage({
  badge,
  title,
  intro,
  updated,
  sections,
  icon,
}) {
  return (
    <LayoutBox component="main" py="xl">
      <Container size="lg">
        <Stack gap="xl">
          <HeroBlock
            eyebrow={badge}
            title={title}
            description={intro}
            sideContent={
              <SurfaceCard>
                <Stack gap="md" align="flex-start">
                  <ThemeIcon size={56} radius="xl" color="teal" variant="light">
                    {icon}
                  </ThemeIcon>
                  <Text>{updated}</Text>
                </Stack>
              </SurfaceCard>
            }
          />

          <SurfaceCard>
            <Accordion variant="separated" radius="xl">
              {sections.map((section) => (
                <Accordion.Item key={section.title} value={section.title}>
                  <Accordion.Control>
                    <Title order={3}>
                      {section.title}
                    </Title>
                  </Accordion.Control>
                  <Accordion.Panel>{section.body}</Accordion.Panel>
                </Accordion.Item>
              ))}
            </Accordion>
          </SurfaceCard>
        </Stack>
      </Container>
    </LayoutBox>
  );
}
