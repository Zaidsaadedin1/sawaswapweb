import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Accordion,
  Badge,
  Button,
  Container,
  Grid,
  Group,
  Image,
  List,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from "@mantine/core";
import {
  ArrowLeft,
  ArrowRight,
  ArrowRightLeft,
  Bot,
  CheckCircle2,
  HandCoins,
  LifeBuoy,
  MessagesSquare,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import heroGrid from "../assets/home/hero-swipe.png";
import heroSignin from "../assets/home/hero-signin.png";
import { isArabicLanguage } from "../lib/isArabicLanguage";
import {
  HeroBlock,
  SectionHeader,
  StoreButtons,
  StoreCards,
  SurfaceCard,
} from "../components/site/PublicPrimitives";

const featureIcons = [Sparkles, MessagesSquare, ShieldCheck];
const professionalIcons = [ShieldCheck, Bot, HandCoins];

export default function Home() {
  const { t, i18n } = useTranslation();
  const isArabic = isArabicLanguage(i18n.resolvedLanguage || i18n.language);
  const directionalArrow = isArabic ? <ArrowLeft size={16} /> : <ArrowRight size={16} />;
  const featureCards = t("marketing.featureCards", { returnObjects: true });
  const faqItems = t("marketing.faq.items", { returnObjects: true });
  const pricingItems = t("marketing.pricing.items", { returnObjects: true });
  const socialProofItems = t("marketing.socialProof.items", { returnObjects: true }).slice(0, 4);

  const processSteps = [
    {
      number: "01",
      title: t("marketing.inside.cards.two.title"),
      text: t("marketing.inside.cards.two.text"),
    },
    {
      number: "02",
      title: t("marketing.inside.cards.one.title"),
      text: t("marketing.inside.cards.one.text"),
    },
    {
      number: "03",
      title: t("marketing.inside.cards.three.title"),
      text: t("marketing.inside.cards.three.text"),
    },
  ];

  const professionalCards = [
    {
      icon: professionalIcons[0],
      title: t("marketing.professional.cards.one.title"),
      text: t("marketing.professional.cards.one.text"),
    },
    {
      icon: professionalIcons[1],
      title: t("marketing.professional.cards.two.title"),
      text: t("marketing.professional.cards.two.text"),
    },
    {
      icon: professionalIcons[2],
      title: t("marketing.professional.cards.three.title"),
      text: t("marketing.professional.cards.three.text"),
    },
  ];

  const storyLinks = [
    {
      to: "/about",
      icon: Sparkles,
      eyebrow: t("about.badge"),
      title: t("about.title"),
      text: t("about.intro"),
    },
    {
      to: "/how-it-works",
      icon: ArrowRightLeft,
      eyebrow: t("howItWorks.badge"),
      title: t("howItWorks.title"),
      text: t("howItWorks.intro"),
    },
    {
      to: "/support",
      icon: LifeBuoy,
      eyebrow: t("nav.support"),
      title: t("support.title"),
      text: t("support.text"),
    },
  ];

  return (
    <main className="careemPageWrap">
      <Container size="xl">
        <Stack gap="xl" className="careemPageStack">
          <HeroBlock
            eyebrow={t("hero.badge")}
            title={t("hero.title")}
            description={t("hero.text")}
            actions={
              <>
                <Button
                  component={Link}
                  to="/items"
                  radius="xl"
                  size="lg"
                  className="careemPrimaryButton"
                  rightSection={directionalArrow}
                >
                  {t("marketing.primaryCta")}
                </Button>
                <Button
                  component={Link}
                  to="/install"
                  radius="xl"
                  size="lg"
                  variant="light"
                  color="green"
                >
                  {t("marketing.secondaryCta")}
                </Button>
              </>
            }
            sideContent={
              <Image src={heroGrid} alt={t("marketing.heroAlt")} />
            }
          />

          <SimpleGrid cols={{ base: 1, md: 3 }} spacing="lg">
            {featureCards.map((card, index) => {
              const Icon = featureIcons[index] || Sparkles;

              return (
                <SurfaceCard key={card.title} className="careemServiceCard">
                  <Stack gap="md">
                    <ThemeIcon size={52} radius="xl" color="green" variant="light">
                      <Icon size={22} />
                    </ThemeIcon>
                    <Title order={3} className="careemMiniTitle">
                      {card.title}
                    </Title>
                    <Text className="careemSectionText">{card.text}</Text>
                  </Stack>
                </SurfaceCard>
              );
            })}
          </SimpleGrid>

          <SurfaceCard>
            <Grid gutter={{ base: "xl", md: 40 }} align="start">
              <Grid.Col span={{ base: 12, lg: 5 }}>
                <SectionHeader
                  eyebrow={t("marketing.companyBadge")}
                  title={t("marketing.companyTitle")}
                  text={t("marketing.companyText")}
                />
                <List
                  mt="xl"
                  spacing="md"
                  icon={
                    <ThemeIcon size={24} radius="xl" color="green" variant="light">
                      <CheckCircle2 size={14} />
                    </ThemeIcon>
                  }
                  className="careemDetailList"
                >
                  <List.Item>{t("marketing.companyChecks.one")}</List.Item>
                  <List.Item>{t("marketing.companyChecks.two")}</List.Item>
                </List>
              </Grid.Col>

              <Grid.Col span={{ base: 12, lg: 7 }}>
                <SimpleGrid cols={{ base: 1, md: 3 }} spacing="lg">
                  {processSteps.map((step) => (
                    <SurfaceCard key={step.number} className="careemServiceCard">
                      <Stack gap="md">

                        <Title order={3} className="careemMiniTitle">
                          {step.title}
                        </Title>
                        <Text className="careemSectionText">{step.text}</Text>
                      </Stack>
                    </SurfaceCard>
                  ))}
                </SimpleGrid>
              </Grid.Col>
            </Grid>
          </SurfaceCard>

          <SurfaceCard tone="dark">
            <Grid gutter={{ base: "xl", md: 36 }} align="center">
              <Grid.Col span={{ base: 12, lg: 5 }}>
                <Image src={heroSignin} alt="SawaSwap app sign in" />
              </Grid.Col>
              <Grid.Col span={{ base: 12, lg: 7 }}>
                <SectionHeader
                  eyebrow={t("marketing.inside.badge")}
                  title={t("marketing.inside.title")}
                  text={t("marketing.inside.text")}
                />
                <StoreButtons className="mt-0" />
              </Grid.Col>
            </Grid>

            <SimpleGrid cols={{ base: 1, md: 3 }} spacing="lg" mt="xl">
              {professionalCards.map((card) => {
                const Icon = card.icon;

                return (
                  <SurfaceCard key={card.title} tone="dark">
                    <Stack gap="md">
                      <ThemeIcon size={52} radius="xl" color="green" variant="light">
                        <Icon size={22} />
                      </ThemeIcon>
                      <Title order={3} className="careemMiniTitle">
                        {card.title}
                      </Title>
                      <Text className="careemSectionText">{card.text}</Text>
                    </Stack>
                  </SurfaceCard>
                );
              })}
            </SimpleGrid>
          </SurfaceCard>

          <div>
            <SectionHeader
              eyebrow={t("marketing.socialProof.badge")}
              title={t("marketing.socialProof.title")}
              text={t("marketing.socialProof.text")}
            />
            <SimpleGrid cols={{ base: 1, md: 2, xl: 4 }} spacing="lg" mt="xl">
              {socialProofItems.map((item) => (
                <SurfaceCard key={`${item.name}-${item.role}`} tone="dark" className="careemTestimonialCard">
                  <Stack gap="md">
                    <Group justify="space-between">
                      <div>
                        <Text className="careemTestimonialName">{item.name}</Text>
                        <Text className="careemTestimonialRole">{item.role}</Text>
                      </div>
                    </Group>
                    <Text>{item.text}</Text>
                  </Stack>
                </SurfaceCard>
              ))}
            </SimpleGrid>
          </div>

          <Grid gutter="lg" align="stretch">
            <Grid.Col span={{ base: 12, lg: 5 }}>
              <SurfaceCard className="careemDownloadBand">
                <SectionHeader
                  eyebrow={t("marketing.pricing.badge")}
                  title={t("marketing.pricing.title")}
                  text={t("marketing.pricing.text")}
                />
                <Title order={3} mt="xl" className="careemHeroTitle" style={{ maxWidth: "none", fontSize: "4rem" }}>
                  {t("marketing.pricing.price")}
                </Title>
                <Text className="careemSectionText">{t("marketing.pricing.period")}</Text>
                <List
                  mt="lg"
                  spacing="sm"
                  icon={
                    <ThemeIcon size={24} radius="xl" color="green" variant="white">
                      <CheckCircle2 size={14} />
                    </ThemeIcon>
                  }
                  className="careemDetailList"
                >
                  {pricingItems.map((item) => (
                    <List.Item key={item}>{item}</List.Item>
                  ))}
                </List>
              </SurfaceCard>
            </Grid.Col>

            <Grid.Col span={{ base: 12, lg: 7 }}>
              <SurfaceCard className="careemFaq">
                <SectionHeader
                  eyebrow={t("marketing.faq.badge")}
                  title={t("marketing.faq.title")}
                  text={t("marketing.faq.text")}
                />
                <Accordion mt="xl" variant="separated" radius="xl">
                  {faqItems.map((item) => (
                    <Accordion.Item key={item.question} value={item.question}>
                      <Accordion.Control>{item.question}</Accordion.Control>
                      <Accordion.Panel>{item.answer}</Accordion.Panel>
                    </Accordion.Item>
                  ))}
                </Accordion>
              </SurfaceCard>
            </Grid.Col>
          </Grid>

          <div>
            <SectionHeader
              eyebrow={t("marketing.storyLinks.badge")}
              title={t("marketing.storyLinks.title")}
              text={t("marketing.storyLinks.text")}
            />
            <SimpleGrid cols={{ base: 1, lg: 3 }} spacing="lg" mt="xl">
              {storyLinks.map((story) => {
                const StoryIcon = story.icon;

                return (
                  <SurfaceCard
                    key={story.to}
                    component={Link}
                    to={story.to}
                    className="careemStoryCard"
                  >
                    <Stack gap="lg">
                      <div className="careemStoryMedia">
                        <StoryIcon size={72} strokeWidth={1.7} className="careemStoryIcon" />
                      </div>
                      <Stack gap="xs">
                        <Badge radius="xl" variant="light" className="careemEyebrowBadge">
                          {story.eyebrow}
                        </Badge>
                        <Title order={3} className="careemMiniTitle">
                          {story.title}
                        </Title>
                        <Text className="careemSectionText">{story.text}</Text>
                      </Stack>
                    </Stack>
                  </SurfaceCard>
                );
              })}
            </SimpleGrid>
          </div>

          <SurfaceCard className="careemDownloadBand">
            <Grid gutter={{ base: "xl", md: 36 }} align="center">
              <Grid.Col span={{ base: 12, lg: 6 }}>
                <SectionHeader
                  eyebrow={t("marketing.downloadBand.badge")}
                  title={t("marketing.downloadBand.title")}
                  text={t("marketing.downloadBand.text")}
                />
              </Grid.Col>
              <Grid.Col span={{ base: 12, lg: 6 }}>
                <StoreCards />
              </Grid.Col>
            </Grid>
          </SurfaceCard>
        </Stack>
      </Container>
    </main>
  );
}
