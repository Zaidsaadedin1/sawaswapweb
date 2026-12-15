import { useRef, useState } from "react";
import { Accordion, Button, Container, Group, Image, Paper, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import { useTranslation } from "react-i18next";
import { StoreButtons } from "../components/site/PublicPrimitives";
import camera from "../assets/products/vintage-camera.png";
import chair from "../assets/products/desk-chair.png";
import bike from "../assets/products/mountain-bike.png";

export default function HowItWorks() {
 const {t}=useTranslation();
 const [index,setIndex]=useState(0);
 const [result,setResult]=useState("");
 const start=useRef(null);
 const products=t("marketing.swipeDemo.products",{returnObjects:true});
 const product=products[index];
 const advance=()=>{setIndex(i=>(i+1)%products.length);setResult("");};
 return <Container component="main" py="xl" size="lg"><Stack gap="xl"><Title>{t("howItWorks.title")}</Title><Text maw={620} c="dimmed">{t("howItWorks.intro")}</Text>
 <SimpleGrid cols={{base:1,md:2}} spacing="xl"><Stack><Accordion defaultValue="0">{t("howItWorks.steps",{returnObjects:true}).map((step,i)=><Accordion.Item key={i} value={String(i)}><Accordion.Control>{step.title}</Accordion.Control><Accordion.Panel>{step.body}</Accordion.Panel></Accordion.Item>)}</Accordion><StoreButtons/></Stack>
 <Paper p="xl" withBorder onTouchStart={e=>{start.current=e.touches[0].clientX;}} onTouchEnd={e=>{const dx=e.changedTouches[0].clientX-start.current;if(Math.abs(dx)>80)setResult(dx>0?"offer":"skip");}}>
 <Stack><Title order={2}>{t("marketing.swipeDemo.title")}</Title><Image src={[camera,chair,bike][index]} h={200} fit="contain" alt={product.name}/><Title order={3}>{product.name}</Title><Text>{product.description}</Text>
 {result ? <Group><Text role="status">{t("marketing.swipeDemo."+result)}</Text><Button onClick={advance}>{t("itemsPage.next")}</Button></Group>:<Group><Button variant="light" onClick={()=>setResult("skip")}>{t("itemsPage.swipeSkip")}</Button><Button onClick={()=>setResult("offer")}>{t("itemsPage.swipeOffer")}</Button></Group>}</Stack></Paper></SimpleGrid></Stack></Container>;
}