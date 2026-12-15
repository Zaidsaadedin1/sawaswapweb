import { Accordion, Anchor, Box, Button, Container, Divider, Group, Paper, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { locale } from "../lib/locale";

const copy = {
 en: {title:"Good things deserve another owner.",intro:"Swap what you have, sell what you’re ready to pass on, or find something you need nearby.",browse:"Browse items",post:"Post an item in the app",ways:"How will you trade?",modes:[["Swap","Offer something of yours in exchange."],["Sell","Set a price and talk to interested buyers."],["Buy","Browse local listings and contact the seller."]]},
 ar: {title:"لأغراضك قصة جديدة مع غيرك.",intro:"بادل ما لديك، أو اعرضه للبيع، أو ابحث عمّا تحتاج إليه بالقرب منك.",browse:"تصفّح الأغراض",post:"أضف غرضاً في التطبيق",ways:"كيف تودّ أن تتبادل؟",modes:[["بادل","اعرض غرضاً تملكه مقابل ما تحتاج إليه."],["بِع","حدّد سعراً وتحدّث مع المشترين المهتمين."],["اشترِ","تصفّح الأغراض القريبة وتواصل مع البائع."]]}
};
export default function Home() {
 const {t}=useTranslation(); const c=copy[locale];
 return <Container component="main" size="lg" py={{base:"xl",md:48}}>
 <Paper bg="#123e36" c="white" radius="lg" p={{base:28,sm:54,md:72}}>
 <Stack gap="xl" align="flex-start"><Title order={1} fz={{base:42,sm:64,md:82}} lh={1.12} maw={790}>{c.title}</Title>
 <Text fz={{base:"md",sm:"xl"}} maw={580} c="#e0ede3">{c.intro}</Text>
 <Group><Button component={Link} to="/items" color="lime" c="dark.9" size="md">{c.browse}</Button>
 <Button component={Link} to="/install" variant="outline" color="white" size="md">{c.post}</Button></Group></Stack></Paper>
 <Stack component="section" gap="xl" py={{base:36,md:60}}><Title order={2}>{c.ways}</Title><SimpleGrid cols={{base:1,sm:3}} spacing="xl">{c.modes.map(([name,info])=><Box key={name}><Divider size="md" color="teal.7" mb="md"/><Title order={3}>{name}</Title><Text mt="xs" c="dimmed">{info}</Text></Box>)}</SimpleGrid><Anchor component={Link} to="/how-it-works">{t("nav.howItWorks")}</Anchor></Stack>
 <Title order={2} mb="md">{t("marketing.faq.badge")}</Title><Accordion>{t("marketing.faq.items",{returnObjects:true}).map(({question,answer})=><Accordion.Item key={question} value={question}><Accordion.Control>{question}</Accordion.Control><Accordion.Panel>{answer}</Accordion.Panel></Accordion.Item>)}</Accordion></Container>;
}