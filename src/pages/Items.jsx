import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { ActionIcon, Alert, Badge, Button, Center, Group, Paper, Skeleton, Stack, Text, Title } from "@mantine/core";
import { ArrowLeft, ArrowRight, ChevronRight, CircleAlert, Filter, HeartHandshake, MapPin, RotateCcw, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { fetchPublicItems, getDisplayOfferType } from "../lib/publicItems";
import PublicItemCard from "../components/site/PublicItemCard";
import { isArabicLanguage } from "../lib/isArabicLanguage";

function HomeSkeleton() {
  return <div className="sawaHomeSkeleton" aria-hidden="true"><div className="sawaToolbarSkeleton"><Skeleton height={42} circle /><Skeleton height={42} width="42%" radius="xl" /><Skeleton height={42} circle /></div><Paper className="sawaSkeletonCard" radius="32"><Skeleton height="58%" radius="26" /><Stack gap="sm" mt="lg"><Skeleton height={25} width="68%" radius="xl" /><Skeleton height={15} width="36%" radius="xl" /><Skeleton height={15} width="52%" radius="xl" /><Skeleton height={42} width="100%" radius="xl" /></Stack></Paper></div>;
}

function FilterBar({ active, onChange, t }) {
  const filters = [
    ["all", t("itemsPage.all", { defaultValue: "All" })],
    ["trade", t("itemsPage.offerTypes.trade", { defaultValue: "Swap" })],
    ["sell", t("itemsPage.offerTypes.sell", { defaultValue: "Sell" })],
    ["free", t("itemsPage.offerTypes.free", { defaultValue: "Free" })],
  ];
  return <div className="sawaFilterBar" role="tablist" aria-label={t("itemsPage.filters", { defaultValue: "Listing filters" })}><div className="sawaFilterIcon"><SlidersHorizontal size={17} /></div>{filters.map(([value, label]) => <button key={value} type="button" role="tab" aria-selected={active === value} className={active === value ? "is-active" : ""} onClick={() => onChange(value)}>{label}</button>)}</div>;
}

export default function Items() {
  const { t, i18n } = useTranslation();
  const isArabic = isArabicLanguage(i18n.resolvedLanguage || i18n.language);
  const [items, setItems] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState(""); const [isConfigured, setIsConfigured] = useState(true);
  const [filter, setFilter] = useState("all"); const [activeIndex, setActiveIndex] = useState(0); const [drag, setDrag] = useState({ x: 0, y: 0, active: false }); const dragStart = useRef(null);

  useEffect(() => { let cancelled = false; async function loadItems() { setLoading(true); setError(""); try { const result = await fetchPublicItems(); if (!cancelled) { setItems(result.items); setIsConfigured(result.isConfigured); } } catch (loadError) { if (!cancelled) setError(loadError.message || t("itemsPage.error")); } finally { if (!cancelled) setLoading(false); } } loadItems(); return () => { cancelled = true; }; }, [t]);
  const filteredItems = useMemo(() => filter === "all" ? items : items.filter((item) => getDisplayOfferType(item) === filter), [filter, items]);
  const visibleItems = filteredItems.slice(activeIndex, activeIndex + 3); const hasMore = activeIndex < filteredItems.length;
  function changeFilter(value) { setFilter(value); setActiveIndex(0); setDrag({ x: 0, y: 0, active: false }); }
  function finishSwipe(direction) { setDrag({ x: direction * 460, y: -20, active: false }); window.setTimeout(() => { setActiveIndex((index) => index + 1); setDrag({ x: 0, y: 0, active: false }); }, 190); }
  function onPointerDown(event) { dragStart.current = { x: event.clientX, y: event.clientY }; event.currentTarget.setPointerCapture?.(event.pointerId); setDrag((value) => ({ ...value, active: true })); }
  function onPointerMove(event) { if (!dragStart.current) return; setDrag({ x: event.clientX - dragStart.current.x, y: event.clientY - dragStart.current.y, active: true }); }
  function onPointerUp() { if (!dragStart.current) return; const direction = Math.abs(drag.x) > 90 ? Math.sign(drag.x) : 0; dragStart.current = null; direction ? finishSwipe(direction) : setDrag({ x: 0, y: 0, active: false }); }

  return <main className="sawaHomePage"><div className="sawaDecor sawaDecorOne" /><div className="sawaDecor sawaDecorTwo" /><div className="sawaHomeInner">
    <header className="sawaHomeHeader"><div><Badge className="sawaEyebrow" radius="xl" leftSection={<Sparkles size={13} />}>{t("itemsPage.badge")}</Badge><Title order={1}>{isArabic ? "اكتشف شيئاً يناسبك" : "Find something worth swapping"}</Title><Text>{t("itemsPage.text")}</Text></div><Group gap="xs" className="sawaQuickActions"><ActionIcon variant="default" aria-label={t("itemsPage.filters", { defaultValue: "Filters" })}><Filter size={18} /></ActionIcon><ActionIcon variant="default" aria-label={t("topBar.languageLabel", { defaultValue: "Location" })}><MapPin size={18} /></ActionIcon><ActionIcon variant="default" aria-label="More options"><span className="sawaDots">•••</span></ActionIcon></Group></header>
    {loading ? <HomeSkeleton /> : null}{!loading && !isConfigured ? <Alert radius="xl" color="yellow" title={t("itemsPage.notConfigured")}>{t("itemsPage.notConfigured")}</Alert> : null}{!loading && error ? <Alert radius="xl" color="red" icon={<CircleAlert size={18} />} title={t("itemsPage.error")}>{error}</Alert> : null}
    {!loading && isConfigured && !error ? <><FilterBar active={filter} onChange={changeFilter} t={t} /><section className="sawaDeckSection" aria-label={t("itemsPage.stackBadge")}><div className="sawaDeckMeta"><Text>{hasMore ? `${activeIndex + 1} / ${filteredItems.length}` : "0 / 0"}</Text><Text className="sawaDeckHint"><ArrowLeft size={14} /> {isArabic ? "اسحب يميناً للتقديم" : "Swipe right to make an offer"}</Text></div>
      {hasMore ? <div className="sawaDeck" onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>{visibleItems.slice().reverse().map((item, reverseIndex) => { const depth = visibleItems.length - 1 - reverseIndex; const isFront = depth === 0; const rotation = isFront ? drag.x / 20 : (depth % 2 ? -2 : 2); const style = isFront ? { transform: `translate3d(${drag.x}px, ${drag.y}px, 0) rotate(${rotation}deg)`, transition: drag.active ? "none" : "transform .2s ease" } : { transform: `translateY(${depth * 12}px) scale(${1 - depth * .035})`, zIndex: -depth }; return <div key={item.id} className={`sawaDeckCard ${isFront ? "is-front" : ""}`} style={style} onPointerDown={isFront ? onPointerDown : undefined}>{isFront && drag.x > 34 ? <div className="sawaSwipeBadge sawaSwipeOffer"><HeartHandshake size={17} />{t("itemsPage.swipeOffer")}</div> : null}{isFront && drag.x < -34 ? <div className="sawaSwipeBadge sawaSwipeSkip"><X size={17} />{t("itemsPage.swipeSkip")}</div> : null}<PublicItemCard item={item} t={t} href={`/items/${item.id}`} compact /></div>; })}</div> : <Center className="sawaEmptyState"><div className="sawaEmptyIcon"><RotateCcw size={25} /></div><Title order={2}>{isArabic ? "خلصت الأغراض حالياً" : "You've seen everything for now"}</Title><Text>{isArabic ? "ارجع لاحقاً أو غيّر الفلاتر لاكتشاف المزيد." : "Come back later or update your filters to discover more."}</Text><Button component={Link} to="/install" radius="xl" rightSection={isArabic ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}>{t("marketing.secondaryCta")}</Button></Center>}
      {hasMore ? <div className="sawaDeckActions"><ActionIcon size="lg" variant="default" onClick={() => finishSwipe(-1)} aria-label={t("itemsPage.swipeSkip")}><X size={20} /></ActionIcon><Button component={Link} to={`/items/${visibleItems[0]?.id}`} radius="xl" variant="light" color="green" rightSection={<ChevronRight size={16} />}>{t("itemsPage.viewItem")}</Button><ActionIcon size="lg" variant="filled" color="green" onClick={() => finishSwipe(1)} aria-label={t("itemsPage.swipeOffer")}><HeartHandshake size={19} /></ActionIcon></div> : null}</section></> : null}
  </div></main>;
}
