import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Container, Text, Title } from "@mantine/core";
import {
  ArrowRight,
  BadgeCheck,
  Camera,
  HandCoins,
  Handshake,
  Layers3,
  LogIn,
  MapPin,
  MessageCircle,
  MessagesSquare,
  MoveLeft,
  MoveRight,
  PackagePlus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Tag,
  UserRound,
  X,
} from "lucide-react";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { StoreButtons } from "../components/site/PublicPrimitives";
import { SwipeCards } from "./Home";
import { isArabicLanguage } from "../lib/isArabicLanguage";

import heroSignin from "../assets/home/hero-signin.png";
import heroSwipe from "../assets/home/hero-swipe.png";

import cameraImage from "../assets/products/vintage-camera.png";
import chairImage from "../assets/products/desk-chair.png";
import bikeImage from "../assets/products/mountain-bike.png";

import postingScreen from "../assets/how-it-works/1f80d3b5-5662-4b38-b5d2-b677007bac4b.png";
import offerScreen from "../assets/how-it-works/6e5fe7b0-06d7-4282-91ae-6268e861e01c.png";
import exchangeScreen from "../assets/how-it-works/6eccf713-6f9e-4e6b-9b3a-5deb6ec28b14.png";

gsap.registerPlugin(ScrollTrigger);

const screenImages = [
  heroSignin,
  postingScreen,
  heroSwipe,
  offerScreen,
  exchangeScreen,
  exchangeScreen,
];

function Phone({
  src,
  alt,
  className = "",
  style,
}) {
  return (
    <div
      className={`howPhone ${className}`}
      style={style}
    >
      <div className="howPhoneSpeaker" />

      <img
        src={src}
        alt={alt}
        draggable={false}
        style={{
          display: "block",
          maxWidth: "100%",
        }}
      />
    </div>
  );
}

export default function HowItWorks() {
  const { t, i18n } = useTranslation();

  const pageRef = useRef(null);
  const heroRef = useRef(null);

  /*
   * The complete journey section.
   */
  const journeyRef = useRef(null);

  /*
   * The element GSAP will physically pin.
   */
  const journeyStageRef = useRef(null);

  const [activeStep, setActiveStep] =
    useState(0);

  const [isMobile, setIsMobile] =
    useState(false);

  const isArabic = isArabicLanguage(
    i18n.resolvedLanguage || i18n.language
  );

  /* ======================================================
     RESPONSIVE STATE
  ====================================================== */

  useEffect(() => {
    const media = window.matchMedia(
      "(max-width: 900px)"
    );

    const update = () => {
      setIsMobile(media.matches);
    };

    update();

    media.addEventListener?.(
      "change",
      update
    );

    return () => {
      media.removeEventListener?.(
        "change",
        update
      );
    };
  }, []);

  /* ======================================================
     CONTENT
  ====================================================== */

  const title = isArabic
    ? "يعمل التطبيق بخطوات بسيطة."
    : "The app works in a few simple steps.";

  const journey = isArabic
    ? [
      "أنشئ ملفك",
      "انشر غرضاً",
      "اكتشف",
      "قدّم عرضاً",
      "تحدث",
    ]
    : [
      "Create profile",
      "Post item",
      "Discover",
      "Make an offer",
      "Chat",
    ];

  const steps = useMemo(() => {
    const translatedRaw = t(
      "howItWorks.steps",
      {
        returnObjects: true,
      }
    );

    const translated = Array.isArray(
      translatedRaw
    )
      ? translatedRaw
      : [];

    const text = isArabic
      ? [
        "تصفح بالسحب",
        "اسحب يميناً لتقديم عرض ويساراً لتخطي الغرض.",
        "تحدث وأكمل الاتفاق",
        "بعد مراجعة العرض، تحدث مع الطرف الآخر واتفقا على تفاصيل التبادل أو البيع.",
      ]
      : [
        "Swipe right to make an offer.",
        "Listings appear as stacked cards. Swipe right to make an offer, or left to skip.",
        "Agree on the details together.",
        "SawaSwap connects you so you can chat, review the offer, and agree on the exchange or sale.",
      ];

    return [
      {
        eyebrow: isArabic
          ? "ابدأ الآن"
          : "GET STARTED",

        title:
          translated?.[0]?.title ||
          (isArabic
            ? "أنشئ ملفك الشخصي"
            : "Create your profile"),

        body:
          translated?.[0]?.body ||
          (isArabic
            ? "أنشئ حسابك وابدأ استخدام سوا سواب."
            : "Create your account and start using SawaSwap."),

        chips: isArabic
          ? [
            "إعداد سريع",
            "جاهز للنشر",
          ]
          : [
            "Quick setup",
            "Ready to post",
          ],

        icons: [
          UserRound,
          ShieldCheck,
        ],
      },

      {
        eyebrow: isArabic
          ? "انشر غرضك"
          : "LIST YOUR ITEM",

        title:
          translated?.[1]?.title ||
          (isArabic
            ? "انشر غرضك بسهولة"
            : "List your item easily"),

        body:
          translated?.[1]?.body ||
          (isArabic
            ? "أضف صورة الغرض وبعض التفاصيل."
            : "Add a photo of your item and a few details."),

        chips: isArabic
          ? [
            "صورة أولاً",
            "بمساعدة الذكاء الاصطناعي",
          ]
          : [
            "Photo first",
            "AI assisted",
          ],

        icons: [
          Camera,
          PackagePlus,
          MapPin,
          Tag,
        ],
      },

      {
        eyebrow: isArabic
          ? "اكتشف"
          : "DISCOVER",

        title: isArabic
          ? "اعثر على ما يستحق التبديل."
          : "Find something worth swapping.",

        body:
          translated?.[2]?.body ||
          (isArabic
            ? "اكتشف الأغراض القريبة منك."
            : "Discover items available around you."),

        chips: [],

        icons: [
          Layers3,
          Search,
          SlidersHorizontal,
        ],
      },

      {
        eyebrow: isArabic
          ? "اسحب"
          : "SWIPE",

        title: text[0],

        body: text[1],

        chips: [],

        icons: [
          MoveRight,
          MoveLeft,
          HandCoins,
          X,
        ],
      },

      {
        eyebrow: isArabic
          ? "تواصل"
          : "CONNECT",

        title:
          translated?.[3]?.title ||
          (isArabic
            ? "راجع العرض"
            : "Review the offer"),

        body: text[3],

        chips: [],

        icons: [
          Handshake,
          MessageCircle,
        ],
      },

      {
        eyebrow: isArabic
          ? "أكمل الاتفاق"
          : "FINISH THE DEAL",

        title: text[2],

        body: text[3],

        chips: [],

        icons: [
          MessagesSquare,
          BadgeCheck,
        ],
      },
    ];
  }, [isArabic, t]);

  /* ======================================================
     GSAP
  ====================================================== */

  useEffect(() => {
    const context = gsap.context(() => {
      /* ----------------------------
         HERO
      ---------------------------- */

      const heroPieces =
        heroRef.current?.querySelectorAll(
          "[data-hero-piece]"
        );

      if (heroPieces?.length) {
        gsap.fromTo(
          heroPieces,
          {
            opacity: 0,
            y: 34,
          },
          {
            opacity: 1,
            y: 0,

            duration: 0.8,
            stagger: 0.12,

            ease: "power3.out",
          }
        );
      }

      /* ----------------------------
         DESKTOP PINNED JOURNEY
      ---------------------------- */

      if (
        !isMobile &&
        journeyStageRef.current
      ) {
        /*
         * We are NOT creating giant invisible DOM
         * elements anymore.
         *
         * GSAP provides the scrolling distance.
         */

        ScrollTrigger.create({
          trigger:
            journeyStageRef.current,

          /*
           * Pin underneath the navigation.
           * Change 72 if your navbar height changes.
           */
          start: "top top+=72",

          /*
           * Total scroll distance.
           *
           * 420 per step = fairly quick.
           * 550 = medium.
           * 700 = slow.
           */
          end: () =>
            `+=${Math.max(
              steps.length * 520,
              window.innerHeight * 3.2
            )}`,

          pin: journeyStageRef.current,

          /*
           * Required.
           *
           * GSAP adds exactly the scroll space needed
           * while keeping the content visible.
           */
          pinSpacing: true,

          scrub: 0.15,

          anticipatePin: 1,

          invalidateOnRefresh: true,

          onEnter: () => {
            setActiveStep(0);
          },

          onUpdate: (self) => {
            /*
             * Convert progress:
             *
             * 0.00 - 0.16 => step 0
             * 0.16 - 0.33 => step 1
             * ...
             */

            const rawIndex = Math.floor(
              self.progress *
              steps.length
            );

            const nextIndex = Math.min(
              steps.length - 1,
              Math.max(
                0,
                rawIndex
              )
            );

            setActiveStep(
              (current) =>
                current === nextIndex
                  ? current
                  : nextIndex
            );
          },

          onLeaveBack: () => {
            setActiveStep(0);
          },
        });
      }

      /* ----------------------------
         MOBILE

         Do normal vertical steps instead of
         pinning an oversized two-column design.
      ---------------------------- */

      if (isMobile) {
        const mobileSteps =
          pageRef.current?.querySelectorAll(
            ".howMobileJourneyStep"
          );

        mobileSteps?.forEach(
          (element, index) => {
            ScrollTrigger.create({
              trigger: element,

              start: "top 60%",
              end: "bottom 40%",

              onEnter: () => {
                setActiveStep(index);
              },

              onEnterBack: () => {
                setActiveStep(index);
              },
            });
          }
        );
      }

      /* ----------------------------
         FINAL CTA PHONE
      ---------------------------- */

      gsap.fromTo(
        ".howFinalPhone",
        {
          y: 28,
        },
        {
          y: -18,

          ease: "none",

          scrollTrigger: {
            trigger: ".howFinalCta",

            start: "top bottom",

            end: "bottom top",

            scrub: true,
          },
        }
      );

      /*
       * Refresh after the browser has completed
       * this render cycle.
       */
      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    }, pageRef);

    return () => {
      context.revert();
    };
  }, [
    isMobile,
    steps.length,
  ]);

  /* ======================================================
     STEP CHANGE ANIMATION
  ====================================================== */

  useEffect(() => {
    if (isMobile) {
      return;
    }

    const phone =
      journeyStageRef.current?.querySelector(
        ".howStickyPhone"
      );

    const copy =
      journeyStageRef.current?.querySelector(
        ".howActiveCopy"
      );

    if (phone) {
      gsap.fromTo(
        phone,
        {
          opacity: 0,
          y: 20,
          scale: 0.975,
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,

          duration: 0.42,

          ease: "power3.out",

          overwrite: true,
        }
      );
    }

    if (copy) {
      gsap.fromTo(
        copy,
        {
          opacity: 0,
          y: 16,
        },
        {
          opacity: 1,
          y: 0,

          duration: 0.38,

          ease: "power3.out",

          overwrite: true,
        }
      );
    }
  }, [
    activeStep,
    isMobile,
  ]);

  /* ======================================================
     SWIPE DEMO
  ====================================================== */

  const productsRaw = t(
    "marketing.swipeDemo.products",
    {
      returnObjects: true,
    }
  );

  const products = Array.isArray(
    productsRaw
  )
    ? productsRaw
    : [];

  const cards = products.map(
    (product, index) => ({
      ...product,

      image:
        [
          cameraImage,
          chairImage,
          bikeImage,
        ][index] || cameraImage,
    })
  );

  const [
    activeCard,
    setActiveCard,
  ] = useState(0);

  const [
    swipeStatus,
    setSwipeStatus,
  ] = useState("idle");

  const [
    swipeResult,
    setSwipeResult,
  ] = useState(null);

  const swipe = (direction) => {
    setSwipeResult(direction);

    setSwipeStatus("result");
  };

  const continueBrowsing = () => {
    if (!cards.length) {
      return;
    }

    setActiveCard(
      (current) =>
        (current + 1) %
        cards.length
    );

    setSwipeResult(null);

    setSwipeStatus("idle");
  };

  /* ======================================================
     STEP CONTENT
  ====================================================== */

  const renderStepContent = (
    step,
    index,
    mobile = false
  ) => (
    <div
      className="howActiveCopy"
      key={`${step.eyebrow}-${index}`}
      style={{
        width: "100%",

        maxWidth: mobile
          ? "100%"
          : 600,

        boxSizing: "border-box",

        textAlign: isArabic
          ? "right"
          : "left",
      }}
    >
      <div
        className="howStepNumber"
        style={{
          marginBottom: 4,

          fontSize: mobile
            ? 56
            : "clamp(64px, 7vw, 105px)",

          lineHeight: 0.85,

          fontWeight: 800,

          color:
            "rgba(8,53,70,.055)",

          userSelect: "none",

          pointerEvents: "none",
        }}
      >
        {String(
          index + 1
        ).padStart(2, "0")}
      </div>

      <span className="howEyebrow">
        {step.eyebrow}
      </span>

      <Title
        order={2}
        style={{
          maxWidth: 600,

          marginTop: 8,
        }}
      >
        {step.title}
      </Title>

      <Text
        style={{
          maxWidth: 590,

          marginTop: 14,

          lineHeight: 1.8,
        }}
      >
        {step.body}
      </Text>

      <div
        className="howStepIcons"
        style={{
          display: "flex",

          flexWrap: "wrap",

          gap: 9,

          marginTop: 20,

          justifyContent: isArabic
            ? "flex-start"
            : "flex-start",
        }}
      >
        {step.icons.map(
          (
            StepIcon,
            iconIndex
          ) => (
            <span
              key={`${index}-${iconIndex}`}
              style={{
                width: 40,
                height: 40,

                display:
                  "inline-flex",

                alignItems:
                  "center",

                justifyContent:
                  "center",

                borderRadius: 12,

                color:
                  "#0aa878",

                background:
                  "rgba(16,201,143,.08)",

                border:
                  "1px solid rgba(16,201,143,.12)",
              }}
            >
              <StepIcon
                size={18}
              />
            </span>
          )
        )}
      </div>

      {step.chips.length >
        0 && (
          <div
            className="howChips"
            style={{
              display: "flex",

              flexWrap: "wrap",

              gap: 8,

              marginTop: 16,
            }}
          >
            {step.chips.map(
              (chip) => (
                <span
                  key={chip}
                  style={{
                    padding:
                      "7px 12px",

                    borderRadius:
                      999,

                    fontSize: 12,

                    fontWeight:
                      600,

                    color:
                      "#087856",

                    background:
                      "rgba(16,201,143,.08)",
                  }}
                >
                  {chip}
                </span>
              )
            )}
          </div>
        )}

      {index === 1 && (
        <div
          className="howAiCallout"
          style={{
            marginTop: 20,

            display: "flex",

            alignItems:
              "flex-start",

            gap: 10,

            maxWidth: 500,

            padding:
              "13px 15px",

            borderRadius: 14,

            color: "#087856",

            background:
              "rgba(16,201,143,.08)",

            border:
              "1px solid rgba(16,201,143,.14)",
          }}
        >
          <Sparkles
            size={19}
            style={{
              flexShrink: 0,
            }}
          />

          <span>
            {isArabic
              ? "يمكن للذكاء الاصطناعي مساعدتك في ملء التفاصيل من صورتك."
              : "AI can help fill the details from your photo."}
          </span>
        </div>
      )}

      {index === 3 && (
        <div
          className="howSwipeRule"
          style={{
            marginTop: 20,

            display: "flex",

            flexWrap: "wrap",

            gap: 10,
          }}
        >
          <span
            style={{
              display:
                "inline-flex",

              alignItems:
                "center",

              gap: 7,

              padding:
                "9px 12px",

              borderRadius: 12,

              background:
                "rgba(255,255,255,.7)",

              border:
                "1px solid rgba(8,53,70,.08)",

              fontSize: 12,
            }}
          >
            <MoveRight
              size={17}
            />

            <b>
              {isArabic
                ? "يمين"
                : "RIGHT"}
            </b>

            {isArabic
              ? "قدّم عرضاً"
              : "Make an offer"}
          </span>

          <span
            style={{
              display:
                "inline-flex",

              alignItems:
                "center",

              gap: 7,

              padding:
                "9px 12px",

              borderRadius: 12,

              background:
                "rgba(255,255,255,.7)",

              border:
                "1px solid rgba(8,53,70,.08)",

              fontSize: 12,
            }}
          >
            <MoveLeft
              size={17}
            />

            <b>
              {isArabic
                ? "يسار"
                : "LEFT"}
            </b>

            {isArabic
              ? "تخطى"
              : "Skip"}
          </span>
        </div>
      )}
    </div>
  );

  /* ======================================================
     PAGE
  ====================================================== */

  return (
    <main
      ref={pageRef}
      className="howPage"
      dir={
        isArabic
          ? "rtl"
          : "ltr"
      }
      style={{
        overflowX: "clip",
      }}
    >
      {/* ==================================================
          HERO
      ================================================== */}

      <section
        className="howHero"
        ref={heroRef}
      >
        <Container
          size="xl"
          className="howHeroInner"
        >
          <div
            className="howHeroCopy"
            data-hero-piece
          >
            <span className="howEyebrow">
              {isArabic
                ? "كيف يعمل"
                : "HOW IT WORKS"}
            </span>

            <Title order={1}>
              {title}
            </Title>

            <Text>
              {t(
                "howItWorks.intro"
              )}
            </Text>

            <div className="howInlineJourney">
              {journey.map(
                (
                  item,
                  index
                ) => (
                  <span key={item}>
                    <i />

                    {item}

                    {index <
                      journey.length -
                      1 && (
                        <ArrowRight
                          size={16}
                        />
                      )}
                  </span>
                )
              )}
            </div>

            <StoreButtons />
          </div>

          <div
            className="howHeroVisual"
            data-hero-piece
          >
            <div className="howGlow" />

            <Phone
              src={postingScreen}
              alt="SawaSwap posting screen"
              className="howHeroPhone howHeroPhoneMain"
            />

            <Phone
              src={offerScreen}
              alt="SawaSwap offer screen"
              className="howHeroPhone howHeroPhoneBack howHeroPhoneBackOne"
            />

            <Phone
              src={exchangeScreen}
              alt="SawaSwap exchanges screen"
              className="howHeroPhone howHeroPhoneBack howHeroPhoneBackTwo"
            />
          </div>
        </Container>
      </section>

      {/* ==================================================
          JOURNEY
      ================================================== */}

      <section
        ref={journeyRef}
        className="howJourney"
        style={{
          /*
           * Override any old massive height
           * from the stylesheet.
           */
          position: "relative",

          height: "auto",

          minHeight: 0,

          padding: 0,

          margin: 0,

          background:
            "#f7fbf9",

          overflow: "visible",
        }}
      >
        {!isMobile ? (
          /*
           * ================================================
           * DESKTOP PINNED STAGE
           * ================================================
           */
          <div
            ref={
              journeyStageRef
            }
            style={{
              position:
                "relative",

              width: "100%",

              height:
                "calc(100vh - 72px)",

              minHeight: 620,

              maxHeight: 900,

              display: "flex",

              alignItems:
                "center",

              boxSizing:
                "border-box",

              background:
                "#f7fbf9",

              overflow: "hidden",

              zIndex: 2,
            }}
          >
            <Container
              size="xl"
              style={{
                width: "100%",

                display: "grid",

                gridTemplateColumns:
                  "minmax(300px, .9fr) minmax(380px, 1.1fr)",

                alignItems:
                  "center",

                gap:
                  "clamp(48px, 8vw, 120px)",

                boxSizing:
                  "border-box",
              }}
            >
              {/* PHONE SIDE */}

              <div
                style={{
                  position:
                    "relative",

                  minWidth: 0,

                  display: "flex",

                  flexDirection:
                    "column",

                  alignItems:
                    "center",

                  justifyContent:
                    "center",
                }}
              >
                {/* PROGRESS */}

                <div
                  style={{
                    display:
                      "flex",

                    alignItems:
                      "center",

                    justifyContent:
                      "center",

                    gap: 7,

                    marginBottom:
                      20,
                  }}
                >
                  {steps.map(
                    (
                      step,
                      index
                    ) => {
                      const active =
                        index ===
                        activeStep;

                      const past =
                        index <
                        activeStep;

                      return (
                        <span
                          key={
                            step.eyebrow
                          }
                          style={{
                            width:
                              active
                                ? 34
                                : 28,

                            height:
                              active
                                ? 34
                                : 28,

                            display:
                              "inline-flex",

                            alignItems:
                              "center",

                            justifyContent:
                              "center",

                            borderRadius:
                              999,

                            fontSize:
                              11,

                            fontWeight:
                              700,

                            color:
                              active
                                ? "#fff"
                                : past
                                  ? "#0ba878"
                                  : "rgba(8,53,70,.4)",

                            background:
                              active
                                ? "#10c98f"
                                : "transparent",

                            border:
                              active
                                ? "1px solid #10c98f"
                                : past
                                  ? "1px solid rgba(16,201,143,.35)"
                                  : "1px solid rgba(8,53,70,.12)",

                            transition:
                              "all .25s ease",

                            boxSizing:
                              "border-box",
                          }}
                        >
                          {index +
                            1}
                        </span>
                      );
                    }
                  )}
                </div>

                {/* PHONE */}

                <div
                  style={{
                    position:
                      "relative",

                    width:
                      "min(100%, 360px)",

                    height:
                      "clamp(360px, 52vh, 530px)",

                    display: "flex",

                    alignItems:
                      "center",

                    justifyContent:
                      "center",
                  }}
                >
                  <div
                    style={{
                      position:
                        "absolute",

                      left: "50%",

                      top: "50%",

                      width:
                        "min(340px, 90%)",

                      aspectRatio:
                        "1 / 1",

                      transform:
                        "translate(-50%, -50%)",

                      borderRadius:
                        "50%",

                      background:
                        "radial-gradient(circle, rgba(16,201,143,.18) 0%, rgba(16,201,143,.07) 42%, transparent 72%)",

                      pointerEvents:
                        "none",
                    }}
                  />

                  <Phone
                    key={`journey-phone-${activeStep}`}
                    src={
                      screenImages[
                      activeStep
                      ]
                    }
                    alt={
                      steps[
                        activeStep
                      ].title
                    }
                    className="howStickyPhone"
                    style={{
                      position:
                        "relative",

                      zIndex: 2,

                      width:
                        "min(250px, 72%)",

                      maxHeight:
                        "100%",
                    }}
                  />
                </div>

                <Text
                  aria-live="polite"
                  style={{
                    marginTop: 10,

                    maxWidth: 300,

                    textAlign:
                      "center",

                    fontSize: 13,

                    fontWeight:
                      600,

                    color:
                      "rgba(8,53,70,.58)",
                  }}
                >
                  {
                    steps[
                      activeStep
                    ].title
                  }
                </Text>
              </div>

              {/* COPY SIDE */}

              <div
                style={{
                  position:
                    "relative",

                  minWidth: 0,

                  display: "flex",

                  alignItems:
                    "center",
                }}
              >
                {renderStepContent(
                  steps[
                  activeStep
                  ],
                  activeStep
                )}
              </div>
            </Container>
          </div>
        ) : (
          /*
           * ================================================
           * MOBILE
           * ================================================
           *
           * No pinning on mobile.
           * Every step is rendered normally.
           */
          <Container
            size="xl"
            style={{
              paddingTop: 60,

              paddingBottom: 60,
            }}
          >
            {steps.map(
              (
                step,
                index
              ) => (
                <div
                  className="howMobileJourneyStep"
                  key={`${step.eyebrow}-mobile`}
                  style={{
                    display:
                      "grid",

                    gridTemplateColumns:
                      "1fr",

                    gap: 25,

                    padding:
                      "44px 0",

                    borderBottom:
                      index <
                        steps.length -
                        1
                        ? "1px solid rgba(8,53,70,.07)"
                        : "none",
                  }}
                >
                  <div
                    style={{
                      position:
                        "relative",

                      width:
                        "100%",

                      minHeight:
                        330,

                      display:
                        "flex",

                      alignItems:
                        "center",

                      justifyContent:
                        "center",
                    }}
                  >
                    <div
                      style={{
                        position:
                          "absolute",

                        width: 280,

                        height: 280,

                        maxWidth:
                          "85vw",

                        maxHeight:
                          "85vw",

                        borderRadius:
                          "50%",

                        background:
                          "radial-gradient(circle, rgba(16,201,143,.14), transparent 70%)",
                      }}
                    />

                    <Phone
                      src={
                        screenImages[
                        index
                        ]
                      }
                      alt={
                        step.title
                      }
                      style={{
                        position:
                          "relative",

                        zIndex: 2,

                        width:
                          "min(220px, 65vw)",
                      }}
                    />
                  </div>

                  {renderStepContent(
                    step,
                    index,
                    true
                  )}
                </div>
              )
            )}
          </Container>
        )}
      </section>

      {/* ==================================================
          SWIPE DEMO
      ================================================== */}

      <section className="howSwipeBreak">
        <Container size="xl">
          <div className="howSectionIntro">
            <span className="howEyebrow">
              {isArabic
                ? "تعلّم السحب"
                : "THE SWAP MOTION"}
            </span>

            <Title order={2}>
              {isArabic
                ? "يميناً لتقديم عرض. يساراً للانتقال."
                : "Right to make an offer. Left to move on."}
            </Title>
          </div>

          {cards.length >
            0 && (
              <div className="howSwipeDemo">
                <span className="howDemoLabel howDemoSkip">
                  <MoveLeft />

                  {isArabic
                    ? "تخطى"
                    : "SKIP"}
                </span>

                <SwipeCards
                  cards={cards}
                  activeIndex={
                    activeCard
                  }
                  onSwipe={
                    swipe
                  }
                  status={
                    swipeStatus
                  }
                  result={
                    swipeResult
                  }
                  onContinue={
                    continueBrowsing
                  }
                  t={t}
                />

                <span className="howDemoLabel howDemoOffer">
                  {isArabic
                    ? "قدّم عرضاً"
                    : "MAKE OFFER"}

                  <MoveRight />
                </span>
              </div>
            )}
        </Container>
      </section>

      {/* ==================================================
          BENEFITS
      ================================================== */}

      <section className="howEasy">
        <Container size="xl">
          <div className="howEasyIntro">
            <span className="howEyebrow">
              {isArabic
                ? "لماذا يبدو الأمر سهلاً"
                : "WHY IT FEELS EASY"}
            </span>

            <Title order={2}>
              {isArabic
                ? "التطبيق يزيل الخطوات الصغيرة التي تبطئك عادةً."
                : "The app removes the small steps that usually slow people down."}
            </Title>
          </div>

          <div className="howBenefits">
            {[
              [
                LogIn,

                isArabic
                  ? "تسجيل دخول أسرع"
                  : "FASTER SIGN IN",

                isArabic
                  ? "ابدأ بسرعة وبسهولة."
                  : "Get moving with a simple, convenient sign in.",
              ],

              [
                Sparkles,

                isArabic
                  ? "نشر بمساعدة الذكاء الاصطناعي"
                  : "AI-ASSISTED LISTING",

                isArabic
                  ? "أضف الصورة ودع الذكاء الاصطناعي يساعدك في التفاصيل."
                  : "Add the photo. Let AI help with the details.",
              ],

              [
                MessagesSquare,

                isArabic
                  ? "عروض واضحة"
                  : "CLEAR OFFERS",

                isArabic
                  ? "تبقى العروض والمطابقات والمحادثات سهلة المتابعة."
                  : "Offers, matches and conversations stay easy to follow.",
              ],
            ].map(
              (
                [
                  Icon,
                  heading,
                  body,
                ],
                index
              ) => (
                <div
                  className="howBenefit"
                  key={heading}
                >
                  <span className="howBenefitNumber">
                    {index +
                      1}
                  </span>

                  <Icon />

                  <b>
                    {heading}
                  </b>

                  <Text>
                    {body}
                  </Text>
                </div>
              )
            )}
          </div>
        </Container>
      </section>

      {/* ==================================================
          FINAL CTA
      ================================================== */}

      <section className="howFinalCta">
        <Container
          size="xl"
          className="howFinalInner"
        >
          <div>
            <span className="howEyebrow">
              {isArabic
                ? "ابدأ التبديل"
                : "YOUR NEXT SWAP"}
            </span>

            <Title order={2}>
              {isArabic
                ? "مستعد للعثور على غرضك القادم؟"
                : "Ready to find your next swap?"}
            </Title>

            <Text>
              {isArabic
                ? "نزّل SawaSwap وابدأ باكتشاف الأغراض من حولك."
                : "Download SawaSwap and start discovering items around you."}
            </Text>

            <StoreButtons />
          </div>

          <Phone
            src={heroSignin}
            alt="SawaSwap account screen"
            className="howFinalPhone"
          />
        </Container>
      </section>
    </main>
  );
}