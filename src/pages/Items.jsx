import { useEffect, useRef, useState } from "react";
import { Alert, Button, Container, Group, Paper, SegmentedControl, Skeleton, Stack, Text, Title } from "@mantine/core";
import { useTranslation } from "react-i18next";
import { fetchPublicItems, getDisplayOfferType } from "../lib/publicItems";
import PublicItemCard from "../components/site/PublicItemCard";
import { locale } from "../lib/locale";

export default function Items() {
  const { t } = useTranslation();
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [index, setIndex] = useState(0);
  const start = useRef(null);
  useEffect(() => {
    let active = true;
    fetchPublicItems().then(value => { if (active) setResult(value); })
      .catch(e => { if (active) setError(e.message || t("itemsPage.error")); });
    return () => { active = false; };
  }, [t]);
  const rows = (result?.items || []).filter(item => filter === "all" || getDisplayOfferType(item) === filter);
  const current = rows[index];
  const next = () => setIndex(i => Math.min(i + 1, rows.length));
  return <Container component="main" py="xl" size="lg"><Stack gap="xl">
    <Title>{t("itemsPage.title")}</Title><Text c="dimmed" maw={640}>{t("itemsPage.text")}</Text>
    {error ? <Alert color="red">{error}</Alert> : !result ? <Skeleton h={180}/> : !result.isConfigured ? <Alert>{t("itemsPage.notConfigured")}</Alert> : <>
    <SegmentedControl fullWidth data={["all","trade","sell","buy","free"].map(value => ({ value, label:value==="all" ? (locale==="ar"?"الكل":"All") : t("itemsPage.offerTypes."+value) }))} value={filter} onChange={v=>{setFilter(v);setIndex(0);}}/>
    {current ? <Stack maw={640} w="100%" mx="auto"><Paper onTouchStart={e=>{start.current=e.touches[0].clientX;}} onTouchEnd={e=>{if(start.current!==null && Math.abs(e.changedTouches[0].clientX-start.current)>80) next();start.current=null;}}>
    <PublicItemCard item={current} t={t} href={"/items/"+current.id}/></Paper><Group justify="space-between"><Button variant="light" onClick={next}>{t("itemsPage.swipeSkip")}</Button><Text>{index+1} / {rows.length}</Text><Button onClick={next}>{t("itemsPage.swipeOffer")}</Button></Group></Stack>
    : <Paper withBorder p="xl"><Stack><Text>{t("itemsPage.empty")}</Text><Button variant="light" onClick={()=>{setFilter("all");setIndex(0);}}>{t("nav.items")}</Button></Stack></Paper>}</>}
  </Stack></Container>;
}