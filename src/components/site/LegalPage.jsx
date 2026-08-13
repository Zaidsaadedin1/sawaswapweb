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
    <main className="careemPageWrap">
      <Container size="xl">
        <Stack gap="xl" className="careemPageStack">
          <HeroBlock
            eyebrow={badge}
            title={title}
            description={intro}
            sideContent={
              <SurfaceCard>
                <Stack gap="md" align="flex-start">
                  <ThemeIcon size={56} radius="xl" color="green" variant="light">
                    {icon}
                  </ThemeIcon>
                  <Text className="careemPillNote">{updated}</Text>
                </Stack>
              </SurfaceCard>
            }
          />

          <SurfaceCard>
            <Accordion className="careemLegalAccordion" variant="separated" radius="xl">
              {sections.map((section) => (
                <Accordion.Item key={section.title} value={section.title}>
                  <Accordion.Control>
                    <Title order={3} className="careemMiniTitle">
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
    </main>
  );
}
