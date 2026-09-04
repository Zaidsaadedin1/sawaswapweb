import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Accordion,
  Anchor,
  Badge,
  Box,
  Container,
  Grid,
  Group,
  Image,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from "@mantine/core";
import {
  ArrowDownLeft,
  ArrowDownRight,
  ArrowRight,
  ArrowRightLeft,
  Bot,
  Check,
  ChevronDown,
  Globe2,
  HandCoins,
  LockKeyhole,
  MessagesSquare,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";
import heroArabic from "../assets/home/hero-arabic.png";
import heroEnglish from "../assets/home/hero-english.png";
import heroSignin from "../assets/home/hero-signin.png";
import heroSwipe from "../assets/home/hero-swipe.png";
import { isArabicLanguage } from "../lib/isArabicLanguage";
import { StoreButtons } from "../components/site/PublicPrimitives";

const green = "#00B875";
const navy = "#062A44";
const muted = "#6B7280";
const mint = "#EAF9F2";
const sectionTitle = { c: navy, fz: { base: 38, sm: 54 }, lh: 1.05, fw: 800 };
const sectionText = { c: muted, fz: 18, lh: 1.7 };

function SectionHeading({ badge, title, text, centered = false }) {
  return (
    <Stack gap="sm" align={centered ? "center" : "flex-start"} mb={52}>
      <Badge color="green" variant="light" size="lg">{badge}</Badge>
      <Title order={2} ta={centered ? "center" : "start"} style={sectionTitle}>{title}</Title>
      {text ? <Text ta={centered ? "center" : "start"} maw={680} style={sectionText}>{text}</Text> : null}
    </Stack>
  );
}

export default function Home() {
  const { t, i18n } = useTranslation();
  const isArabic = isArabicLanguage(i18n.resolvedLanguage || i18n.language);
  const heroImage = isArabic ? heroArabic : heroEnglish;
  const faqItems = t("marketing.faq.items", { returnObjects: true });
  const testimonials = t("marketing.socialProof.items", { returnObjects: true }).slice(0, 3);
  const steps = t("howItWorks.steps", { returnObjects: true });
  const stepIcons = [UserRound, Sparkles, ArrowRightLeft, MessagesSquare];
  const features = [
    [t("marketing.professional.cards.two.title"), t("marketing.professional.cards.two.text"), Bot, 2],
    [t("features.swipe"), t("marketing.professional.cards.one.text"), ArrowRightLeft, 1],
    [t("features.chat"), t("marketing.inside.cards.three.text"), MessagesSquare, 1],
    [t("features.safe"), t("marketing.professional.cards.three.text"), ShieldCheck, 1],
    [t("features.filters"), t("features.matches"), Globe2, 1],
  ];

  return (
    <Box component="main" bg="#F7FAF8" c={navy}>
      <Box component="section" bg="white" w="100%">
        <Image src={heroImage} alt={t("marketing.heroAlt")} w="100%" h="auto" fit="contain" style={{ objectPosition: "top" }} />
      </Box>

      <Box component="section" py={{ base: 80, md: 128 }}>
        <Container size="xl">
          <SectionHeading badge={t("howItWorks.badge")} title={t("howItWorks.title")} text={t("howItWorks.intro")} />
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="xl">
            {steps.map((step, index) => {
              const Icon = stepIcons[index] || Sparkles;
              return (
                <Stack key={step.title} gap="sm" pos="relative">
                  <Text fz={64} fw={900} lh={1} c="rgba(6,42,68,.14)">0{index + 1}</Text>
                  <ThemeIcon size={52} radius="lg" color="green" variant="light"><Icon size={23} /></ThemeIcon>
                  <Title order={3} c={navy} fz={22}>{step.title}</Title>
                  <Text style={sectionText}>{step.body}</Text>
                </Stack>
              );
            })}
          </SimpleGrid>
        </Container>
      </Box>

      <Box component="section" py={{ base: 80, md: 125 }} bg={navy} c="white">
        <Container size="xl">
          <Grid gutter={{ base: 48, md: 90 }} align="center">
            <Grid.Col span={{ base: 12, md: 6 }}>
              <Box pos="relative" mih={{ base: 360, md: 560 }} style={{ display: "grid", placeItems: "center" }}>
                <Paper pos="absolute" w="52%" h="69%" radius={34} bg="#C5F2DF" style={{ transform: "rotate(-10deg) translate(-70px, 25px)" }} />
                <Paper pos="absolute" w="52%" h="69%" radius={34} bg="white" opacity={0.7} style={{ transform: "rotate(9deg) translate(75px, 15px)" }} />
                <Image src={heroSwipe} alt={t("marketing.inside.cards.three.title")} maw={650} mah={590} fit="contain" pos="relative" style={{ zIndex: 1 }} />
                <Group pos="absolute" top="23%" left="4%" c="#75E5B4" fw={800} style={{ transform: "rotate(-12deg)", zIndex: 2 }}><ArrowDownLeft size={23} />{t("itemsPage.swipeSkip")}</Group>
                <Group pos="absolute" top="38%" right={0} c="#75E5B4" fw={800} style={{ transform: "rotate(10deg)", zIndex: 2 }}>{t("itemsPage.swipeOffer")}<ArrowDownRight size={23} /></Group>
              </Box>
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 6 }}>
              <Stack gap="lg">
                <Badge color="green" variant="light" size="lg">{t("itemsPage.stackBadge")}</Badge>
                <Title order={2} c="white" style={sectionTitle}>{t("itemsPage.stackTitle")}</Title>
                <Text c="rgba(255,255,255,.7)" fz={18} lh={1.7}>{t("itemsPage.stackText")}</Text>
                <Stack gap="md" mt="md">
                  {[["→", t("itemsPage.swipeOffer"), t("marketing.professional.cards.one.text"), green], ["←", t("itemsPage.swipeSkip"), t("marketing.inside.cards.three.text"), "rgba(255,255,255,.12)" ]].map(([mark, title, body, color]) => <Group key={title} align="center"><ThemeIcon size={44} radius="xl" color="green" style={{ background: color, color: "white" }}>{mark}</ThemeIcon><Stack gap={2}><Text fw={800} c="white">{title}</Text><Text fz="sm" c="rgba(255,255,255,.58)">{body}</Text></Stack></Group>)}
                </Stack>
              </Stack>
            </Grid.Col>
          </Grid>
        </Container>
      </Box>

      <Box component="section" py={{ base: 80, md: 128 }} bg={mint}>
        <Container size="xl"><Grid gutter={{ base: 48, md: 90 }} align="center"><Grid.Col span={{ base: 12, md: 6 }}><Stack gap="lg"><Badge color="green" variant="light" size="lg" leftSection={<Bot size={14} />}>{t("marketing.companyBadge")}</Badge><Title order={2} style={sectionTitle}>{t("marketing.inside.cards.one.title")}</Title><Text style={sectionText}>{t("marketing.inside.cards.one.text")}</Text><Stack gap="sm" mt="md">{[t("marketing.companyChecks.one"), t("marketing.featureCards.0.text", { defaultValue: "Add the details people need to see." })].map((item) => <Group key={item} gap="sm"><ThemeIcon size={25} radius="xl" color="green"><Check size={15} /></ThemeIcon><Text fw={700} c={navy}>{item}</Text></Group>)}</Stack></Stack></Grid.Col><Grid.Col span={{ base: 12, md: 6 }}><Box ta="center"><Image src={heroSignin} alt={t("marketing.inside.title")} h={520} fit="contain" mx="auto" /></Box></Grid.Col></Grid></Container>
      </Box>

      <Box component="section" py={{ base: 80, md: 128 }} bg="white"><Container size="xl"><SectionHeading badge={t("marketing.whyLove.title")} title={t("features.title")} text={t("marketing.whyLove.text")} /><SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="md">{features.map(([title, body, Icon, span], index) => <Paper key={title} p="xl" radius="xl" bg={index === 0 ? navy : "#F7FAF8"} c={index === 0 ? "white" : navy} style={{ gridColumn: span === 2 ? "span 2" : undefined }}><Stack gap="md"><ThemeIcon size={46} radius="lg" color="green" variant={index === 0 ? "filled" : "light"}><Icon size={21} /></ThemeIcon><Title order={3} c="inherit" fz={index === 0 ? 28 : 21}>{title}</Title><Text c={index === 0 ? "rgba(255,255,255,.68)" : muted} lh={1.65}>{body}</Text></Stack></Paper>)}</SimpleGrid></Container></Box>

      <Box component="section" py={105} bg={green}><Container size="xl"><Grid align="center"><Grid.Col span={{ base: 12, md: 1 }}><Text fz={120} lh={0.5} ff="Georgia, serif">“</Text></Grid.Col><Grid.Col span={{ base: 12, md: 6 }}><Stack gap="md"><Badge color="dark" variant="light" size="lg">{t("marketing.companyBadge")}</Badge><Title order={2} c={navy} style={sectionTitle}>{isArabic ? "مش مجرد سوق." : "More than a marketplace."}</Title><Text c={navy} fz={22} fw={700}>{isArabic ? "مجتمع يساعد الأشياء الجيدة تلاقي أصحاب جدد." : "Good things deserve new people."}</Text></Stack></Grid.Col><Grid.Col span={{ base: 12, md: 5 }}><Image src={heroEnglish} alt="" mah={330} fit="cover" radius="xl" /></Grid.Col></Grid></Container></Box>

      <Box component="section" py={{ base: 80, md: 128 }}><Container size="xl"><Grid gutter={100} align="center"><Grid.Col span={{ base: 12, md: 6 }}><SectionHeading badge={t("about.communityTitle")} title={t("about.missionTitle")} text={t("about.mission")} /></Grid.Col><Grid.Col span={{ base: 12, md: 6 }}><Stack gap={0}>{[[ShieldCheck, t("marketing.professional.cards.three.title")], [LockKeyhole, t("features.safe")], [HandCoins, t("marketing.professional.cards.one.title")]].map(([Icon, label]) => <Group key={label} py="lg" gap="md" style={{ borderBottom: "1px solid rgba(6,42,68,.1)" }}><Icon color={green} /><Text fw={800} c={navy}>{label}</Text></Group>)}</Stack></Grid.Col></Grid></Container></Box>

      {testimonials.length > 0 ? <Box component="section" py={{ base: 80, md: 128 }} bg="white"><Container size="xl"><SectionHeading badge={t("marketing.socialProof.badge")} title={t("marketing.socialProof.title")} /><SimpleGrid cols={{ base: 1, md: 3 }} spacing="md">{testimonials.map((item) => <Paper key={item.name} p="xl" radius="xl" bg="#F7FAF8" style={{ borderTop: `3px solid ${green}` }}><Stack gap="md"><Text style={sectionText}>“{item.text}”</Text><Text fw={800} c={navy}>{item.name}</Text><Text size="sm" c={green}>{item.role}</Text></Stack></Paper>)}</SimpleGrid></Container></Box> : null}

      <Box component="section" py={90} bg="white"><Container size="xl"><Grid align="end"><Grid.Col span={{ base: 12, md: 6 }}><Stack gap="md"><Badge color="green" variant="light" size="lg">{t("marketing.storyLinks.badge")}</Badge><Title order={2} style={sectionTitle}>{t("marketing.storyLinks.title")}</Title></Stack></Grid.Col><Grid.Col span={{ base: 12, md: 6 }}><Text style={sectionText}>{t("marketing.storyLinks.text")}</Text></Grid.Col></Grid><SimpleGrid cols={{ base: 1, md: 3 }} spacing="md" mt="xl">{[["/about", Sparkles, "nav.about"], ["/how-it-works", ArrowRightLeft, "nav.howItWorks"], ["/support", MessagesSquare, "nav.support"]].map(([to, Icon, key]) => <Anchor component={Link} to={to} key={to} underline="never"><Paper p="lg" radius="lg" bg="#F7FAF8"><Group fw={800} c={navy}><Icon color={green} size={20} />{t(key)}<ArrowRight size={17} style={{ marginInlineStart: "auto" }} /></Group></Paper></Anchor>)}</SimpleGrid></Container></Box>

      <Box component="section" py={128}><Container size="sm"><SectionHeading centered badge={t("marketing.faq.badge")} title={t("marketing.faq.title")} text={t("marketing.faq.text")} /><Accordion chevron={<ChevronDown size={19} />} variant="default">{faqItems.map((item) => <Accordion.Item key={item.question} value={item.question}><Accordion.Control>{item.question}</Accordion.Control><Accordion.Panel>{item.answer}</Accordion.Panel></Accordion.Item>)}</Accordion></Container></Box>

      <Box component="section" py={100} bg={navy} c="white"><Container size="xl"><Grid gutter={70} align="center"><Grid.Col span={{ base: 12, md: 7 }}><Stack gap="lg"><Badge color="green" variant="light" size="lg">{t("marketing.downloadBand.badge")}</Badge><Title order={2} c="white" style={sectionTitle}>{t("marketing.downloadBand.title")}</Title><Text c="rgba(255,255,255,.68)" fz={18} lh={1.7}>{t("marketing.downloadBand.text")}</Text><Group align="baseline"><Text fz={36} fw={900} c="white">{t("marketing.pricing.price")}</Text><Text c="rgba(255,255,255,.6)">{t("marketing.pricing.period")}</Text></Group><StoreButtons /></Stack></Grid.Col><Grid.Col span={{ base: 12, md: 5 }}><Image src={heroSwipe} alt="" h={410} fit="contain" /></Grid.Col></Grid></Container></Box>
    </Box>
  );
}
