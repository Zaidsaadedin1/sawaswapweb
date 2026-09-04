import { Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Accordion,
  Anchor,
  Badge,
  Box,
  Button,
  Center,
  Container,
  Grid,
  Group,
  Image,
  Loader,
  Paper,
  Overlay,
  Portal,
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
  MoreHorizontal,
  MessagesSquare,
  MousePointer2,
  ShieldCheck,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import heroArabic from "../assets/home/hero-arabic.png";
import heroEnglish from "../assets/home/hero-english.png";
import heroSwipe from "../assets/home/hero-swipe.png";
import aiPostingGif from "../assets/ai-posting.gif";
import cameraImage from "../assets/products/vintage-camera.png";
import chairImage from "../assets/products/desk-chair.png";
import bikeImage from "../assets/products/mountain-bike.png";
import { isArabicLanguage } from "../lib/isArabicLanguage";
import { StoreButtons } from "../components/site/PublicPrimitives";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const green = "#00B875";
const navy = "#062A44";
const muted = "#6B7280";
const mint = "#EAF9F2";
const sectionTitle = { c: navy, fz: { base: 38, sm: 54 }, lh: 1.05, fw: 800 };
const sectionText = { c: muted, fz: 18, lh: 1.7 };

function SectionHeading({ badge, title, text, centered = false }) {
  return (
    <Stack gap="sm" align={centered ? "center" : "flex-start"} mb={52} data-reveal>
      <Badge color="green" variant="light" size="lg">{badge}</Badge>
      <Title order={2} ta={centered ? "center" : "start"} style={sectionTitle}>{title}</Title>
      {text ? <Text ta={centered ? "center" : "start"} maw={680} style={sectionText}>{text}</Text> : null}
    </Stack>
  );
}

export function SwipeCards({ cards, activeIndex, onSwipe, status, result, onContinue, t }) {
  const cardRefs = useRef([]);
  const dragRef = useRef({ startX: 0, pointerId: null });

  useEffect(() => {
    cardRefs.current.forEach((card, index) => {
      if (!card) return;
      const offset = (index - activeIndex + cards.length) % cards.length;
      gsap.to(card, {
        x: offset * 18,
        y: offset * 16,
        rotation: offset === 0 ? 0 : offset % 2 ? 5 : -5,
        scale: 1 - offset * 0.06,
        opacity: offset > 2 ? 0 : 1,
        zIndex: cards.length - offset,
        duration: 0.55,
        ease: "power3.out",
      });
    });
  }, [activeIndex, cards.length]);

  const startDrag = (event) => {
    if (event.currentTarget.dataset.index !== String(activeIndex)) return;
    dragRef.current = { startX: event.clientX, pointerId: event.pointerId };
    event.currentTarget.setPointerCapture(event.pointerId);
    gsap.to(event.currentTarget, { scale: 1.03, duration: 0.35, ease: "power2.out" });
    gsap.set(event.currentTarget.querySelectorAll('[data-feedback]'), { opacity: 0, scale: 0.9 });
    gsap.to(document.querySelector('[data-drag-hint]'), { opacity: 0, y: 8, duration: 0.25, ease: "power2.out" });
  };
  const dragCard = (event) => {
    if (dragRef.current.pointerId !== event.pointerId) return;
    const delta = event.clientX - dragRef.current.startX;
    const progress = Math.min(Math.abs(delta) / 160, 1);
    gsap.set(event.currentTarget, { x: delta, y: Math.abs(delta) * 0.08, rotation: delta / 18, scale: 1 + progress * 0.025 });
    gsap.set(event.currentTarget.querySelector('[data-feedback="right"]'), { opacity: delta > 0 ? progress : 0, scale: 0.9 + progress * 0.1 });
    gsap.set(event.currentTarget.querySelector('[data-feedback="left"]'), { opacity: delta < 0 ? progress : 0, scale: 0.9 + progress * 0.1 });
  };
  const finishDrag = (event) => {
    if (dragRef.current.pointerId !== event.pointerId) return;
    const delta = event.clientX - dragRef.current.startX;
    dragRef.current.pointerId = null;
    event.currentTarget.releasePointerCapture(event.pointerId);
    if (Math.abs(delta) > 110) {
      const direction = delta > 0 ? "right" : "left";
      gsap.to(event.currentTarget, { x: delta > 0 ? 620 : -620, y: -45, rotation: delta > 0 ? 24 : -24, opacity: 0, duration: 0.6, ease: "power3.inOut", onComplete: () => onSwipe(direction) });
    } else {
      gsap.to(event.currentTarget, { x: 0, y: 0, rotation: 0, scale: 1, duration: 0.8, ease: "elastic.out(1, 0.45)" });
      gsap.to(event.currentTarget.querySelectorAll('[data-feedback]'), { opacity: 0, scale: 0.9, duration: 0.2 });
    }
  };

  return <Box pos="relative" w={{ base: 300, sm: 470 }} h={{ base: 560, sm: 700 }} mx="auto" style={{ perspective: 1200 }}>
    <Box pos="absolute" inset="8% -12% -5%" bg="rgba(0,184,117,.16)" style={{ borderRadius: "42% 58% 52% 48%", transform: "rotate(-8deg)" }} />
    <Text data-drag-hint pos="absolute" bottom={-34} left={0} right={0} ta="center" c={muted} fz="sm"><MousePointer2 size={16} style={{ verticalAlign: "middle", marginInlineEnd: 6 }} />{t("marketing.swipeDemo.dragHint")}</Text>
    {cards.map((card, index) => { return <Paper key={card.name} ref={(node) => { cardRefs.current[index] = node; }} data-index={index} onPointerDown={startDrag} onPointerMove={dragCard} onPointerUp={finishDrag} onPointerCancel={finishDrag} pos="absolute" inset={0} p="lg" radius={36} bg="white" c={navy} withBorder style={{ cursor: index === activeIndex && status === "idle" ? "grab" : "default", touchAction: "none", transformOrigin: "bottom center", willChange: "transform, opacity", borderColor: "rgba(255,255,255,.55)", boxShadow: "0 32px 70px rgba(0,0,0,.28)" }}><Box pos="absolute" top={25} left={25} style={{ opacity: 0, transform: "scale(.9)", zIndex: 4 }} data-feedback="right"><Badge color="green" size="xl" leftSection={<Check size={16} />}>{t("marketing.swipeDemo.offer")}</Badge></Box><Box pos="absolute" top={25} right={25} style={{ opacity: 0, transform: "scale(.9)", zIndex: 4 }} data-feedback="left"><Badge color="red" size="xl" leftSection={<X size={16} />}>{t("marketing.swipeDemo.skip")}</Badge></Box><Stack h="100%" justify="space-between"><Group justify="space-between"><Badge color="green" variant="light">{card.category}</Badge><MoreHorizontal size={20} color="#9CA3AF" aria-label={t("marketing.swipeDemo.menuLabel")} /></Group><Box bg="#F7FAF8" p="sm" style={{ borderRadius: 28 }}><Image src={card.image} alt={card.name} h={{ base: 230, sm: 285 }} fit="cover" radius="xl" /></Box><Stack gap={4}><Title order={3} ta="start" c={navy} fz={{ base: 23, sm: 28 }}>{card.name}</Title><Text ta="start" c={green} fw={700}>{card.details}</Text><Text ta="start" c={muted} lh={1.55} lineClamp={2}>{card.description}</Text></Stack><Group grow gap="sm"><Paper p="sm" radius="lg" bg="#FFF1F2" c="#D9485F"><Group justify="center" gap="xs"><X size={17} /> <Text fw={800} size="sm">{t("marketing.swipeDemo.skip")}</Text></Group></Paper><Paper p="sm" radius="lg" bg={mint} c={green}><Group justify="center" gap="xs"><HandCoins size={17} /> <Text fw={800} size="sm">{t("marketing.swipeDemo.offer")}</Text></Group></Paper></Group></Stack></Paper>; })}
    {status === "result" ? <Paper pos="absolute" inset={0} p="xl" radius={32} bg="rgba(255,255,255,.97)" style={{ zIndex: 10, display: "grid", placeItems: "center", textAlign: "center" }}><Stack align="center" gap="md"><ThemeIcon size={70} radius="xl" color="green" variant="light"><Check size={31} /></ThemeIcon><Title order={3} c={navy}>{result === "right" ? t("marketing.swipeDemo.matched") : t("marketing.swipeDemo.skipped")}</Title><Button color="green" radius="xl" onClick={onContinue}>{t("marketing.swipeDemo.continue")}</Button></Stack></Paper> : null}
  </Box>;
}

function SwipeExperience({ t }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [status, setStatus] = useState("idle");
  const [result, setResult] = useState(null);
  const products = t("marketing.swipeDemo.products", { returnObjects: true });
  const cards = products.map((product, index) => ({ ...product, image: [cameraImage, chairImage, bikeImage][index] || cameraImage }));
  const swipe = (direction) => {
    if (status !== "idle") return;
    setResult(direction);
    setStatus("loading");
    window.setTimeout(() => setStatus("result"), 750);
  };
  const continueBrowsing = () => { setActiveIndex((index) => (index + (result === "right" ? 1 : cards.length - 1)) % cards.length); setResult(null); setStatus("idle"); };
  return <><Box component="section" py={{ base: 80, md: 125 }} bg="transparent" c={navy}><Container size="xl"><Grid gutter={{ base: 55, md: 100 }} align="center" justify="center"><Grid.Col span={{ base: 12, md: 5 }} order={{ base: 1, md: 1 }}><Stack gap="lg" maw={520}><Badge color="green" variant="light" size="lg">{t("marketing.swipeDemo.eyebrow")}</Badge><Title order={2} c={navy} style={sectionTitle}>{t("marketing.swipeDemo.title")}</Title><Text c={muted} fz={18} lh={1.7}>{t("marketing.swipeDemo.text")}</Text><Group gap="md" mt="md"><ThemeIcon size={44} radius="xl" color="green"><ArrowRight size={22} /></ThemeIcon><Stack gap={2}><Text fw={800} c={green}>{t("marketing.swipeDemo.swipeRight")}</Text><Text fz="sm" c={muted}>{t("marketing.swipeDemo.offer")}</Text></Stack></Group><Group gap="md"><ThemeIcon size={44} radius="xl" variant="light" color="red"><ArrowRight size={22} style={{ transform: "rotate(180deg)" }} /></ThemeIcon><Stack gap={2}><Text fw={700} c={navy}>{t("marketing.swipeDemo.swipeLeft")}</Text><Text fz="sm" c={muted}>{t("marketing.swipeDemo.skip")}</Text></Stack></Group><Text c={muted} fz="sm" mt="md">{t("marketing.swipeDemo.tryNow")}</Text></Stack></Grid.Col><Grid.Col span={{ base: 12, md: 6 }} order={{ base: 2, md: 2 }}><Stack align="center" gap="md"><SwipeCards cards={cards} activeIndex={activeIndex} onSwipe={swipe} status={status} result={result} onContinue={continueBrowsing} t={t} /><Text c={muted} fz="sm">{t("marketing.swipeDemo.swipeRight")} · {t("marketing.swipeDemo.swipeLeft")}</Text></Stack></Grid.Col></Grid></Container></Box>{status === "loading" ? <Portal><Overlay fixed zIndex={1000} color={navy} backgroundOpacity={0.78}><Center h="100vh"><Stack align="center" gap="md"><Loader color={green} type="dots" size="xl" /><Text c="white" fw={800} fz="lg">{t("marketing.swipeDemo.loading")}</Text></Stack></Center></Overlay></Portal> : null}</>;
}

export default function Home() {
  const { t, i18n } = useTranslation();
  const pageRef = useRef(null);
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

  useEffect(() => {
    const context = gsap.context(() => {
      gsap.utils.toArray("[data-reveal]").forEach((element) => {
        gsap.fromTo(element, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.75, ease: "power3.out", scrollTrigger: { trigger: element, start: "top 86%", once: true } });
      });
    }, pageRef);
    return () => context.revert();
  }, []);

  return (
    <Box component="main" className="sawaHome" ref={pageRef} bg="#F7FAF8" c={navy}>
      <Box component="section" bg="white" w="100%">
        <Image src={heroImage} alt={t("marketing.heroAlt")} w="100%" h="auto" fit="contain" style={{ objectPosition: "top" }} />
      </Box>

      <Box component="section" className="howItWorksSection" py={{ base: 80, md: 120 }} bg="#F7FAF8" style={{ minHeight: 720 }}>
        <Container size="xl"><Grid gutter={{ base: 48, md: 110 }} align="start"><Grid.Col span={{ base: 12, md: 5 }}><Box pos="sticky" top={24}><SectionHeading badge={t("howItWorks.badge")} title={t("howItWorks.title")} text={t("howItWorks.intro")} /><Text c={green} fw={800} fz="lg">{t("howItWorks.summaryTitle")}</Text><Text c={muted} mt="xs" maw={440} lh={1.7}>{t("howItWorks.summary")}</Text></Box></Grid.Col><Grid.Col span={{ base: 12, md: 7 }}><Stack gap={0}>{steps.map((step, index) => { const Icon = stepIcons[index] || Sparkles; return <Group key={step.title} align="flex-start" wrap="nowrap" gap="xl" mih={{ base: 150, md: 170 }} py={{ base: "xl", md: 34 }} style={{ borderBottom: "1px solid rgba(6,42,68,.12)" }}><Text fz={{ base: 52, md: 80 }} fw={900} lh={1} c="rgba(6,42,68,.16)"></Text><Stack gap="sm" style={{ flex: 1 }}><ThemeIcon size={60} radius="lg" color="green" variant="light"><Icon size={27} /></ThemeIcon><Title order={3} c={navy} fz={{ base: 24, md: 31 }}>{step.title}</Title><Text maw={620} fz={{ base: 17, md: 18 }} style={sectionText}>{step.body}</Text></Stack></Group>; })}</Stack></Grid.Col></Grid></Container>
      </Box>

      <><SwipeExperience t={t} /><Box component="section" py={{ base: 80, md: 125 }} bg={navy} c="white" style={{ display: "none" }}>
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
                  {[["→", t("itemsPage.swipeOffer"), t("marketing.professional.cards.one.text"), green], ["←", t("itemsPage.swipeSkip"), t("marketing.inside.cards.three.text"), "rgba(255,255,255,.12)"]].map(([mark, title, body, color]) => <Group key={title} align="center"><ThemeIcon size={44} radius="xl" color="green" style={{ background: color, color: "white" }}>{mark}</ThemeIcon><Stack gap={2}><Text fw={800} c="white">{title}</Text><Text fz="sm" c="rgba(255,255,255,.58)">{body}</Text></Stack></Group>)}
                </Stack>
              </Stack>
            </Grid.Col>
          </Grid>
        </Container>
      </Box></>

      <Box component="section" py={{ base: 90, md: 125 }} bg={mint} style={{ minHeight: 700 }}>
        <Container size="xl"><Grid gutter={{ base: 48, md: 90 }} align="center"><Grid.Col span={{ base: 12, md: 6 }}><Stack gap="lg"><Badge color="green" variant="light" size="lg" leftSection={<Bot size={14} />}>{t("marketing.companyBadge")}</Badge><Title order={2} style={sectionTitle}>{t("marketing.inside.cards.one.title")}</Title><Text style={sectionText}>{t("marketing.inside.cards.one.text")}</Text><Stack gap="sm" mt="md">{[t("marketing.companyChecks.one"), t("marketing.featureCards.0.text", { defaultValue: "Add the details people need to see." })].map((item) => <Group key={item} gap="sm"><ThemeIcon size={25} radius="xl" color="green"><Check size={15} /></ThemeIcon><Text fw={700} c={navy}>{item}</Text></Group>)}</Stack></Stack></Grid.Col><Grid.Col span={{ base: 12, md: 6 }}><Paper p="md" radius={36} bg="white" shadow="xl" maw={520} mx="auto"><Image src={aiPostingGif} alt={t("marketing.inside.title")} w="100%" radius="xl" /></Paper></Grid.Col></Grid></Container>
      </Box>

      <Box component="section" py={{ base: 90, md: 125 }} bg="white" style={{ minHeight: 720 }}><Container size="xl"><SectionHeading badge={t("marketing.whyLove.title")} title={t("features.title")} text={t("marketing.whyLove.text")} /><SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="md">{features.map(([title, body, Icon, span], index) => <Paper key={title} p={{ base: "xl", md: 34 }} radius="xl" bg={index === 0 ? navy : "#F7FAF8"} c={index === 0 ? "white" : navy} mih={{ base: 220, md: index === 0 ? 420 : 260 }} style={{ gridColumn: span === 2 ? "span 2" : undefined }}><Stack gap="md"><ThemeIcon size={52} radius="lg" color="green" variant={index === 0 ? "filled" : "light"}><Icon size={24} /></ThemeIcon><Title order={3} c="inherit" fz={index === 0 ? 32 : 24}>{title}</Title><Text c={index === 0 ? "rgba(255,255,255,.68)" : muted} fz={17} lh={1.65}>{body}</Text></Stack></Paper>)}</SimpleGrid></Container></Box>

      <Box component="section" py={105} bg={green}><Container size="xl"><Grid align="center"><Grid.Col span={{ base: 12, md: 1 }}><Text fz={120} lh={0.5} ff="Georgia, serif">“</Text></Grid.Col><Grid.Col span={{ base: 12, md: 6 }}><Stack gap="md"><Badge color="dark" variant="light" size="lg">{t("marketing.companyBadge")}</Badge><Title order={2} c={navy} style={sectionTitle}>{isArabic ? "مش مجرد سوق." : "More than a marketplace."}</Title><Text c={navy} fz={22} fw={700}>{isArabic ? "مجتمع يساعد الأشياء الجيدة تلاقي أصحاب جدد." : "Good things deserve new people."}</Text></Stack></Grid.Col><Grid.Col span={{ base: 12, md: 5 }}><SimpleGrid cols={3} spacing="sm" style={{ transform: "rotate(-4deg)" }}><Paper p="xs" radius="xl" bg="white" shadow="md" mt="xl"><Image src={cameraImage} alt={t("marketing.swipeDemo.products.0.name")} h={160} fit="cover" radius="lg" /></Paper><Paper p="xs" radius="xl" bg="white" shadow="xl"><Image src={chairImage} alt={t("marketing.swipeDemo.products.1.name")} h={190} fit="cover" radius="lg" /></Paper><Paper p="xs" radius="xl" bg="white" shadow="md" mt="lg"><Image src={bikeImage} alt={t("marketing.swipeDemo.products.2.name")} h={150} fit="cover" radius="lg" /></Paper></SimpleGrid></Grid.Col></Grid></Container></Box>

      <Box component="section" py={{ base: 80, md: 120 }}><Container size="xl"><Grid gutter={100} align="center"><Grid.Col span={{ base: 12, md: 6 }}><Stack gap="lg"><Badge color="green" variant="light" size="lg">{t("about.communityTitle")}</Badge><Title order={2} style={sectionTitle}>{t("about.missionTitle")}</Title><Text fz={{ base: 24, md: 36 }} fw={800} lh={1.18} c={navy}>{t("about.communityTitle")}</Text><Text style={sectionText}>{t("about.mission")}</Text></Stack></Grid.Col><Grid.Col span={{ base: 12, md: 6 }}><Stack gap={0}>{[[ShieldCheck, t("marketing.professional.cards.three.title")], [LockKeyhole, t("features.safe")], [HandCoins, t("marketing.professional.cards.one.title")]].map(([Icon, label]) => <Group key={label} py="xl" gap="md" style={{ borderBottom: "1px solid rgba(6,42,68,.1)" }}><ThemeIcon size={52} radius="xl" variant="light" color="green"><Icon /></ThemeIcon><Text fw={800} fz={19} c={navy}>{label}</Text></Group>)}</Stack></Grid.Col></Grid></Container></Box>

      {testimonials.length > 0 ? <Box component="section" py={{ base: 80, md: 128 }} bg="white"><Container size="xl"><SectionHeading badge={t("marketing.socialProof.badge")} title={t("marketing.socialProof.title")} /><SimpleGrid cols={{ base: 1, md: 3 }} spacing="md">{testimonials.map((item) => <Paper key={item.name} p="xl" radius="xl" bg="#F7FAF8" style={{ borderTop: `3px solid ${green}` }}><Stack gap="md"><Text style={sectionText}>“{item.text}”</Text><Text fw={800} c={navy}>{item.name}</Text><Text size="sm" c={green}>{item.role}</Text></Stack></Paper>)}</SimpleGrid></Container></Box> : null}

      <Box component="section" py={90} bg="white"><Container size="xl"><Grid align="end"><Grid.Col span={{ base: 12, md: 6 }}><Stack gap="md"><Badge color="green" variant="light" size="lg">{t("marketing.storyLinks.badge")}</Badge><Title order={2} style={sectionTitle}>{t("marketing.storyLinks.title")}</Title></Stack></Grid.Col><Grid.Col span={{ base: 12, md: 6 }}><Text style={sectionText}>{t("marketing.storyLinks.text")}</Text></Grid.Col></Grid><SimpleGrid cols={{ base: 1, md: 3 }} spacing="md" mt="xl">{[["/about", Sparkles, "nav.about"], ["/how-it-works", ArrowRightLeft, "nav.howItWorks"], ["/support", MessagesSquare, "nav.support"]].map(([to, Icon, key]) => <Anchor component={Link} to={to} key={to} underline="never"><Paper p="lg" radius="lg" bg="#F7FAF8"><Group fw={800} c={navy}><Icon color={green} size={20} />{t(key)}<ArrowRight size={17} style={{ marginInlineStart: "auto" }} /></Group></Paper></Anchor>)}</SimpleGrid></Container></Box>

      <Box component="section" py={128}><Container size="sm"><SectionHeading centered badge={t("marketing.faq.badge")} title={t("marketing.faq.title")} text={t("marketing.faq.text")} /><Accordion chevron={<ChevronDown size={19} />} variant="default">{faqItems.map((item) => <Accordion.Item key={item.question} value={item.question}><Accordion.Control>{item.question}</Accordion.Control><Accordion.Panel>{item.answer}</Accordion.Panel></Accordion.Item>)}</Accordion></Container></Box>

      <Box component="section" py={{ base: 90, md: 120 }} bg={navy} c="white" style={{ minHeight: 550 }}><Container size="xl"><Grid gutter={70} align="center"><Grid.Col span={{ base: 12, md: 7 }}><Stack gap="lg"><Badge color="green" variant="light" size="lg">{t("marketing.downloadBand.badge")}</Badge><Title order={2} c="white" style={{ ...sectionTitle, fz: { base: 42, md: 64 } }}>{t("marketing.downloadBand.title")}</Title><Text c="rgba(255,255,255,.7)" fz={19} lh={1.7}>{t("marketing.downloadBand.text")}</Text><StoreButtons /></Stack></Grid.Col><Grid.Col span={{ base: 12, md: 5 }}><Image src={heroSwipe} alt="" h={{ base: 350, md: 560 }} fit="contain" /></Grid.Col></Grid></Container></Box>

    </Box>
  );
}
