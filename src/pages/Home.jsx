import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Container,
  Grid,
  Group,
  Paper,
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
  Check,
  Download,
  HeartHandshake,
  MessageCircle,
  PlusCircle,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";
import { ANDROID_APP_URL, IOS_APP_URL } from "../lib/appStores";

export default function Home() {
  const { t, i18n } = useTranslation();
  const directionalArrow = i18n.language === "ar" ? <ArrowLeft size={17} /> : <ArrowRight size={17} />;
  const inlineArrow = i18n.language === "ar" ? <ArrowLeft size={16} /> : <ArrowRight size={16} />;
  const [slide, setSlide] = useState(0);
  const [swipeIndex, setSwipeIndex] = useState(0);
  const [aiStepIndex, setAiStepIndex] = useState(0);
  const statItems = t("marketing.stats", { returnObjects: true });
  const trustPills = t("marketing.trustPills", { returnObjects: true });
  const swipeCards = t("marketing.appPreview.swipeCards", { returnObjects: true });
  const aiSteps = t("marketing.appPreview.aiSteps", { returnObjects: true });

  const slides = [
    {
      title: t("slider.oneTitle"),
      text: t("slider.oneText"),
      icon: PlusCircle,
      accent: "green",
    },
    {
      title: t("slider.twoTitle"),
      text: t("slider.twoText"),
      icon: ArrowRightLeft,
      accent: "green",
    },
    {
      title: t("slider.threeTitle"),
      text: t("slider.threeText"),
      icon: MessageCircle,
      accent: "green",
    },
  ];

  const features = [
    { icon: PlusCircle, text: t("features.post") },
    { icon: ArrowRightLeft, text: t("features.swipe") },
    { icon: Search, text: t("features.filters") },
    { icon: HeartHandshake, text: t("features.matches") },
    { icon: MessageCircle, text: t("features.chat") },
    { icon: ShieldCheck, text: t("features.safe") },
  ];

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setSlide((current) => (current + 1) % slides.length);
    }, 3200);

    return () => window.clearInterval(intervalId);
  }, [slides.length]);

  useEffect(() => {
    const swipeTimer = window.setInterval(() => {
      setSwipeIndex((current) => (current + 1) % swipeCards.length);
    }, 2600);

    const aiTimer = window.setInterval(() => {
      setAiStepIndex((current) => (current + 1) % aiSteps.length);
    }, 1800);

    return () => {
      window.clearInterval(swipeTimer);
      window.clearInterval(aiTimer);
    };
  }, [aiSteps.length, swipeCards.length]);

  return (
    <main className="homePage">
      <section className="heroShell">
        <div className="ambientOrb orbOne" />
        <div className="ambientOrb orbTwo" />
        <div className="ambientGrid" />

        <Container size="xl" className="heroContainer">
          <Grid gutter={{ base: 40, lg: 80 }} align="center">
            <Grid.Col span={{ base: 12, lg: 7 }}>
              <motion.div
                initial={{ opacity: 0, y: 36 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: "easeOut" }}
              >
                <Stack gap="xl">
                  <Group gap="sm" className="heroAnnouncement">
                    <Sparkles size={15} />
                    <span>{t("hero.badge")}</span>
                  </Group>

                  <Stack gap="lg">
                    <Title order={1} className="heroTitle">
                      {t("marketing.heroTitle")}
                    </Title>
                    <Text className="heroText">{t("hero.text")}</Text>
                    <Group gap="sm" className="heroPills">
                      {trustPills.map((item) => (
                        <Badge key={item} radius="xl" variant="light" className="heroPill">
                          {item}
                        </Badge>
                      ))}
                    </Group>
                  </Stack>

                  <Group gap="md" className="heroActions">
                    <Button
                      component={Link}
                      to="/items"
                      size="xl"
                      radius="xl"
                      className="primaryCta"
                      rightSection={directionalArrow}
                    >
                      {t("marketing.primaryCta")}
                    </Button>
                    <Button
                      component={Link}
                      to="/how-it-works"
                      size="xl"
                      radius="xl"
                      variant="light"
                      className="secondaryCta"
                    >
                      {t("nav.howItWorks")}
                    </Button>
                  </Group>

                  <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md" className="heroStatsGrid">
                    {statItems.map((item, index) => (
                      <motion.div
                        key={item.label}
                        initial={{ opacity: 0, y: 22 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.18 + index * 0.08 }}
                      >
                        <Paper className="heroStatCard" radius="xl">
                          <Text className="heroStatValue">{item.value}</Text>
                          <Text className="heroStatLabel">{item.label}</Text>
                        </Paper>
                      </motion.div>
                    ))}
                  </SimpleGrid>
                </Stack>
              </motion.div>
            </Grid.Col>

            <Grid.Col span={{ base: 12, lg: 5 }}>
              <motion.div
                className="showcaseColumn"
                initial={{ opacity: 0, scale: 0.94, y: 26 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              >
                <motion.div
                  className="floatingBadge top"
                  animate={{ y: [0, -10, 0], rotate: [0, 2, 0] }}
                  transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
                >
                  <TrendingUp size={16} />
                  <span>{t("marketing.floating.top")}</span>
                </motion.div>

                <motion.div
                  className="floatingBadge bottom"
                  animate={{ y: [0, 12, 0], x: [0, 4, 0] }}
                  transition={{ repeat: Infinity, duration: 7, ease: "easeInOut" }}
                >
                  <Zap size={16} />
                  <span>{t("marketing.floating.bottom")}</span>
                </motion.div>

                <Card className="heroShowcaseCard" radius={32}>
                  <Group justify="space-between" className="showcaseTopBar">
                    <div>
                      <Text className="showcaseEyebrow">{t("marketing.showcase.eyebrow")}</Text>
                      <Title order={3}>{t("marketing.showcase.title")}</Title>
                    </div>
                    <Avatar.Group spacing="sm">
                      <Avatar color="green">S</Avatar>
                      <Avatar color="green">A</Avatar>
                      <Avatar color="green">W</Avatar>
                    </Avatar.Group>
                  </Group>

                  <div className="appPreviewGrid">
                    <motion.div
                      className="previewPhone swipePhone"
                      initial={{ opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.45 }}
                    >
                      <Group justify="space-between" className="previewPhoneTop">
                        <div>
                          <Text className="previewLabel">
                            {t("marketing.appPreview.swipeBadge")}
                          </Text>
                          <Title order={4}>{t("marketing.appPreview.swipeTitle")}</Title>
                        </div>
                        <ThemeIcon size={42} radius={16} variant="light" color="green">
                          <ArrowRightLeft size={22} />
                        </ThemeIcon>
                      </Group>

                      <div className="swipeStack">
                        {swipeCards.map((card, index) => {
                          const relativeIndex =
                            (index - swipeIndex + swipeCards.length) % swipeCards.length;
                          const isActive = relativeIndex === 0;

                          return (
                            <motion.div
                              key={card.title}
                              className={`swipeCard${isActive ? " active" : ""}`}
                              animate={{
                                scale: isActive ? 1 : relativeIndex === 1 ? 0.94 : 0.88,
                                y: isActive ? 0 : relativeIndex === 1 ? 18 : 30,
                                x: isActive ? 0 : relativeIndex === 1 ? 10 : 0,
                                rotate: isActive ? 0 : relativeIndex === 1 ? -4 : 4,
                                opacity: relativeIndex > 2 ? 0 : isActive ? 1 : 0.72,
                              }}
                              transition={{ duration: 0.45, ease: "easeOut" }}
                            >
                              <div className="swipeCardMedia" />
                              <div className="swipeCardBody">
                                <Group justify="space-between" align="flex-start">
                                  <div>
                                    <Text className="swipeCardTitle">{card.title}</Text>
                                    <Text className="swipeCardMeta">{card.meta}</Text>
                                  </div>
                                  <Badge radius="xl" className="swipeDecision">
                                    {isActive ? card.decision : card.secondaryDecision}
                                  </Badge>
                                </Group>
                                <Text className="swipeCardText">{card.text}</Text>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    </motion.div>

                    <motion.div
                      className="previewPhone aiPhone"
                      initial={{ opacity: 0, x: -24 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.45, delay: 0.06 }}
                    >
                      <Group justify="space-between" className="previewPhoneTop">
                        <div>
                          <Text className="previewLabel">
                            {t("marketing.appPreview.aiBadge")}
                          </Text>
                          <Title order={4}>{t("marketing.appPreview.aiTitle")}</Title>
                        </div>
                        <ThemeIcon size={42} radius={16} variant="light" color="green">
                          <Bot size={22} />
                        </ThemeIcon>
                      </Group>

                      <Paper className="aiPromptBubble" radius="xl">
                        <Text>{t("marketing.appPreview.aiPrompt")}</Text>
                      </Paper>

                      <Stack gap="sm" className="aiFields">
                        {aiSteps.map((step, index) => {
                          const isFilled = index <= aiStepIndex;

                          return (
                            <motion.div
                              key={step.label}
                              className={`aiField${isFilled ? " filled" : ""}`}
                              animate={{ opacity: isFilled ? 1 : 0.55, y: isFilled ? 0 : 6 }}
                              transition={{ duration: 0.28 }}
                            >
                              <div>
                                <Text className="aiFieldLabel">{step.label}</Text>
                                <Text className="aiFieldValue">{isFilled ? step.value : "..."}</Text>
                              </div>
                              <ThemeIcon
                                size={30}
                                radius="xl"
                                variant={isFilled ? "filled" : "light"}
                                color="green"
                              >
                                <Check size={16} />
                              </ThemeIcon>
                            </motion.div>
                          );
                        })}
                      </Stack>
                    </motion.div>
                  </div>

                  <SimpleGrid cols={2} spacing="sm" className="miniMetrics">
                    <Paper radius="xl" className="miniMetric">
                      <Text className="miniMetricValue">98%</Text>
                      <Text className="miniMetricLabel">{t("marketing.metrics.polish")}</Text>
                    </Paper>
                    <Paper radius="xl" className="miniMetric">
                      <Text className="miniMetricValue">3s</Text>
                      <Text className="miniMetricLabel">{t("marketing.metrics.speed")}</Text>
                    </Paper>
                  </SimpleGrid>

                  <Group gap="xs" className="showcaseDots">
                    {slides.map((item, index) => (
                      <button
                        key={item.title}
                        type="button"
                        className={slide === index ? "showcaseDot active" : "showcaseDot"}
                        onClick={() => setSlide(index)}
                        aria-label={item.title}
                      />
                    ))}
                  </Group>
                </Card>
              </motion.div>
            </Grid.Col>
          </Grid>
        </Container>
      </section>

      <Container size="xl" className="homeSectionStack">
        <motion.section
          className="marqueePanel"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.6 }}
        >
          <div className="marqueeTrack">
            {[...trustPills, ...trustPills].map((item, index) => (
              <span key={`${item}-${index}`}>{item}</span>
            ))}
          </div>
        </motion.section>

        <section className="featureNarrative">
          <Stack gap="sm" className="sectionIntro">
            <Badge radius="xl" variant="light" className="sectionBadge">
              {t("marketing.sections.interface.badge")}
            </Badge>
            <Title order={2}>{t("marketing.sections.interface.title")}</Title>
            <Text>{t("marketing.sections.interface.text")}</Text>
          </Stack>

          <SimpleGrid cols={{ base: 1, md: 2, xl: 3 }} spacing="lg">
            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <motion.div
                  key={feature.text}
                  initial={{ opacity: 0, y: 26 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.35 }}
                  transition={{ duration: 0.45, delay: index * 0.07 }}
                >
                  <Card className="featurePanel" radius={28}>
                    <ThemeIcon size={56} radius={18} variant="light" color="green">
                      <Icon size={28} />
                    </ThemeIcon>
                    <Title order={3}>{feature.text}</Title>
                    <Text>{t("marketing.sections.interface.cardText")}</Text>
                  </Card>
                </motion.div>
              );
            })}
          </SimpleGrid>
        </section>

        <section className="downloadSection">
          <Grid gutter="lg" align="stretch">
            <Grid.Col span={{ base: 12, md: 5 }}>
              <motion.div
                initial={{ opacity: 0, x: -22 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{ duration: 0.55 }}
              >
                <Stack gap="lg">
                  <Badge radius="xl" variant="light" className="sectionBadge">
                    {t("marketing.sections.install.badge")}
                  </Badge>
                  <Title order={2}>{t("marketing.sections.install.title")}</Title>
                  <Text>{t("marketing.sections.install.text")}</Text>
                </Stack>
              </motion.div>
            </Grid.Col>

            <Grid.Col span={{ base: 12, md: 7 }}>
              <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="lg">
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                >
                  <Card component="a" href={ANDROID_APP_URL} className="downloadCard" radius={28}>
                    <ThemeIcon size={58} radius={20} variant="light" color="green">
                      <Download size={28} />
                    </ThemeIcon>
                    <Title order={3}>{t("itemDownload.androidTitle")}</Title>
                    <Text>{t("itemDownload.androidText")}</Text>
                    <Group gap="xs" className="downloadLink">
                      <span>{t("itemDownload.downloadNow")}</span>
                      {inlineArrow}
                    </Group>
                  </Card>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ delay: 0.08 }}
                >
                  <Card component="a" href={IOS_APP_URL} className="downloadCard" radius={28}>
                    <ThemeIcon size={58} radius={20} variant="light" color="green">
                      <Download size={28} />
                    </ThemeIcon>
                    <Title order={3}>{t("itemDownload.iosTitle")}</Title>
                    <Text>{t("itemDownload.iosText")}</Text>
                    <Group gap="xs" className="downloadLink">
                      <span>{t("itemDownload.downloadNow")}</span>
                      {inlineArrow}
                    </Group>
                  </Card>
                </motion.div>
              </SimpleGrid>
            </Grid.Col>
          </Grid>
        </section>
      </Container>
    </main>
  );
}
