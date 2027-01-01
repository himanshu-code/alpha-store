"use client";

import React, { useEffect, useState } from "react";
import {
  AlertModal,
  AlertModalAction,
  AlertModalCancel,
  AlertModalContent,
  AlertModalDescription,
  AlertModalTitle,
  AlertModalTrigger,
  Badge,
  Button,
  Card,
  CardDescription,
  CardFooter,
  CardMedia,
  CardTitle,
  Checkbox,
  CheckboxGroup,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  InputField,
  Modal,
  ModalClose,
  ModalContent,
  ModalDescription,
  ModalDrawerContent,
  ModalTitle,
  ModalTrigger,
  RadioGroup,
  RadioItem,
  Searchbar,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Toast,
  ToastAction,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui";

type Lang = "en" | "hi";
type Theme = "light" | "dark";

const COPY = {
  en: {
    brand: "Samaan",
    subtitle: "Design System",
    heroBadge: "v1.0 · Radix Primitives + Bilingual Storefront",
    heroTitle: "Built for crisp everyday shopping in English & Hindi.",
    heroDesc:
      "A pure white canvas, deep charcoal ink, a single indigo accent, and an 8px spacing grid engineered with Radix UI primitives so Devanagari and Latin scripts breathe side by side.",
    navColors: "Colors",
    navType: "Typography",
    navLayout: "Layout & Shapes",
    navComponents: "Components",
    colorsTitle: "Color System",
    colorsDesc:
      "Anchored on #FFFFFF surface and #1B1B24 ink with a single Indigo (#4F46E5) accent. All pairs meet or exceed WCAG AA contrast.",
    typeTitle: "Typography Scale",
    typeDesc:
      "Red Hat Display for headings, Instrument Sans for product titles and body, Red Hat Mono for SKUs, and Noto Sans Devanagari fallback.",
    layoutTitle: "Layout, Spacing & Shapes",
    layoutDesc:
      "12-column max-1280px desktop grid (24px margins/gutters), 4-column mobile grid (16px margins/gutters), anchored to an 8px spacing grid.",
    componentsTitle: "Radix React Component Library",
    componentsDesc:
      "Individual accessible React components built with @radix-ui/react-* primitives and min-h-[40px] bilingual resilience.",
    addToCart: "Add to cart",
    addedToast: "Added Brass Tea Kettle to cart",
    viewCart: "View cart",
    saveLater: "Save for later",
    outOfStock: "Out of stock",
    searchPlaceholder: "Search for groceries, home & more...",
    pincodeLabel: "Delivery Pincode",
    pincodeHint: "Enter 6-digit Indian postal code",
    mobileLabel: "Mobile Number",
    openModal: "Open Address Modal",
    openAlert: "Open Remove Alert",
    openDrawer: "Open Cart Drawer",
    triggerToast: "Show Success Toast",
    modalTitle: "Select Delivery Address",
    modalDesc: "Choose where your Samaan order should be delivered.",
    modalCancel: "Cancel",
    modalConfirm: "Confirm",
    alertTitle: "Remove item from cart?",
    alertDesc: "This item will be removed from your shopping bag.",
    alertKeep: "Keep",
    alertRemove: "Remove",
    drawerTitle: "Your Cart",
    subtotal: "Subtotal",
    checkout: "Proceed to Checkout",
    product1Title: "Handcrafted Ceramic Kettle",
    product1Sub: "1.2 L · Matte Glaze",
    product2Title: "Stainless Steel Masala Dabba",
    product2Sub: "7 Containers · Airtight Lid",
    categoryKitchen: "Kitchen",
    categoryElectronics: "Home & Electronics",
    categoryElectronicsSub: "240+ everyday essentials",
    promoTitle: "Festive Home Essentials",
    promoSub: "Up to 20% off · Starting ₹499",
    tabOverview: "Overview",
    tabSpecs: "Specifications",
    tabReviews: "Reviews",
    deliverySpeed: "Delivery Speed",
    sameDay: "Same-day delivery",
    cod: "Cash on Delivery",
    paymentMethod: "Payment Method",
    upiLabel: "UPI (Google Pay, PhonePe, Paytm)",
    whatsappUpdates: "WhatsApp order updates",
    expressAlerts: "Express Delivery Alerts",
    expressAlertsDesc: "Get instant SMS when your order is out for delivery.",
    inStock: "In Stock",
    delivered: "Delivered",
    sortButton: "Sort & Categories",
    sortRelevance: "Relevance",
    sortPrice: "Price: Low to High",
    sortRating: "Customer Rating",
    moreCategories: "Browse Categories",
  },
  hi: {
    brand: "सामान",
    subtitle: "डिज़ाइन सिस्टम",
    heroBadge: "v1.0 · रेडिक्स प्रिमिटिव्स + द्विभाषी स्टोरफ्रंट",
    heroTitle: "अंग्रेज़ी और हिंदी में सहज दैनिक खरीदारी के लिए निर्मित।",
    heroDesc:
      "शुद्ध सफ़ेद कैनवास, गहरा चारकोल टेक्स्ट, एक इंडिगो एक्सेंट और Radix UI प्रिमिटिव्स पर आधारित 8px स्पेसिंग ग्रिड।",
    navColors: "रंग",
    navType: "टाइपोग्राफी",
    navLayout: "लेआउट और आकार",
    navComponents: "कंपोनेंट्स",
    colorsTitle: "रंग प्रणाली",
    colorsDesc:
      "#FFFFFF सतह और #1B1B24 टेक्स्ट पर आधारित, मुख्य क्रियाओं के लिए इंडिगो (#4F46E5) एक्सेंट के साथ। सभी जोड़े WCAG AA मानक पूरा करते हैं।",
    typeTitle: "टाइपोग्राफी स्केल",
    typeDesc:
      "शीर्षकों के लिए Red Hat Display, उत्पाद और बॉडी के लिए Instrument Sans, SKU के लिए Red Hat Mono और देवनागरी के लिए Noto Sans Devanagari।",
    layoutTitle: "लेआउट, स्पेसिंग और आकार",
    layoutDesc:
      "डेस्कटॉप पर 12-कॉलम ग्रिड (अधिकतम 1280px, 24px गटर) और मोबाइल पर 4-कॉलम ग्रिड (16px गटर), 8px स्पेसिंग ग्रिड पर आधारित।",
    componentsTitle: "रेडिक्स रिएक्ट कंपोनेंट लाइब्रेरी",
    componentsDesc:
      "@radix-ui/react-* प्रिमिटिव्स और min-h-[40px] द्विभाषी सपोर्ट के साथ निर्मित सुलभ रिएक्ट कंपोनेंट्स।",
    addToCart: "कार्ट में जोड़ें",
    addedToast: "पीतल की केतली कार्ट में जोड़ी गई",
    viewCart: "कार्ट देखें",
    saveLater: "बाद के लिए सहेजें",
    outOfStock: "स्टॉक समाप्त",
    searchPlaceholder: "किराना, घरेलू सामान और अधिक खोजें...",
    pincodeLabel: "डिलीवरी पिनकोड",
    pincodeHint: "6 अंकों का भारतीय पिनकोड दर्ज करें",
    mobileLabel: "मोबाइल नंबर",
    openModal: "पता मोडल खोलें",
    openAlert: "आइटम हटाने का अलर्ट",
    openDrawer: "कार्ट ड्रॉअर खोलें",
    triggerToast: "सफलता टोस्ट दिखाएं",
    modalTitle: "डिलीवरी का पता चुनें",
    modalDesc: "चुनें कि आपका सामान ऑर्डर कहाँ डिलीवर किया जाए।",
    modalCancel: "रद्द करें",
    modalConfirm: "पुष्टि करें",
    alertTitle: "कार्ट से आइटम हटाएं?",
    alertDesc: "यह आइटम आपके शॉपिंग बैग से हटा दिया जाएगा।",
    alertKeep: "रखें",
    alertRemove: "हटाएं",
    drawerTitle: "आपका कार्ट",
    subtotal: "कुल राशि",
    checkout: "चेकआउट पर जाएं",
    product1Title: "हस्तनिर्मित सिरेमिक केतली",
    product1Sub: "1.2 लीटर · मैट फ़िनिश",
    product2Title: "स्टेनलेस स्टील मसाला डिब्बा",
    product2Sub: "7 कटोरी · एयरटाइट ढक्कन",
    categoryKitchen: "रसोई",
    categoryElectronics: "घर और इलेक्ट्रॉनिक्स",
    categoryElectronicsSub: "240+ दैनिक ज़रूरी सामान",
    promoTitle: "त्योहारी घरेलू सामान",
    promoSub: "20% तक की छूट · ₹499 से शुरू",
    tabOverview: "विवरण",
    tabSpecs: "विशेषताएं",
    tabReviews: "समीक्षाएं",
    deliverySpeed: "डिलीवरी का समय",
    sameDay: "आज ही डिलीवरी",
    cod: "कैश ऑन डिलीवरी",
    paymentMethod: "भुगतान का तरीका",
    upiLabel: "यूपीआई (Google Pay, PhonePe, Paytm)",
    whatsappUpdates: "व्हाट्सएप ऑर्डर अपडेट",
    expressAlerts: "तेज़ डिलीवरी अलर्ट",
    expressAlertsDesc: "ऑर्डर डिलीवरी के लिए निकलने पर तुरंत SMS प्राप्त करें।",
    inStock: "स्टॉक में",
    delivered: "डिलीवर हो गया",
    sortButton: "क्रमबद्ध करें और श्रेणियां",
    sortRelevance: "प्रासंगिकता",
    sortPrice: "कीमत: कम से अधिक",
    sortRating: "ग्राहक रेटिंग",
    moreCategories: "अन्य श्रेणियां",
  },
} as const;

const COLOR_SWATCHES = [
  { name: "primary", cssVar: "--primary", onVar: "--on-primary", light: "#4F46E5", dark: "#C3C0FF" },
  { name: "primary-container", cssVar: "--primary-container", onVar: "--on-primary-container", light: "#E2DFFF", dark: "#4F46E5" },
  { name: "secondary", cssVar: "--secondary", onVar: "--on-secondary", light: "#58579B", dark: "#C3C0FF" },
  { name: "secondary-container", cssVar: "--secondary-container", onVar: "--on-secondary-container", light: "#F2EFFF", dark: "#413F82" },
  { name: "tertiary", cssVar: "--tertiary", onVar: "--on-tertiary", light: "#7E3000", dark: "#FFB695" },
  { name: "tertiary-container", cssVar: "--tertiary-container", onVar: "--on-tertiary-container", light: "#FFDBCC", dark: "#7E3000" },
  { name: "error", cssVar: "--error", onVar: "--on-error", light: "#BA1A1A", dark: "#FFB4AB" },
  { name: "success", cssVar: "--success", onVar: "--on-success", light: "#15803D", dark: "#15803D" },
  { name: "warning", cssVar: "--warning", onVar: "--on-warning", light: "#B45309", dark: "#B45309" },
];

const SURFACE_SWATCHES = [
  { name: "background", cssVar: "--background", light: "#FFFFFF", dark: "#13121B" },
  { name: "surface-container-lowest", cssVar: "--surface-container-lowest", light: "#FFFFFF", dark: "#0E0D16" },
  { name: "surface-container-low", cssVar: "--surface-container-low", light: "#F8F7FC", dark: "#1B1B24" },
  { name: "surface-container", cssVar: "--surface-container", light: "#F0ECF9", dark: "#1F1F28" },
  { name: "surface-container-high", cssVar: "--surface-container-high", light: "#EAE6F4", dark: "#2A2933" },
  { name: "surface-container-highest", cssVar: "--surface-container-highest", light: "#E4E1EE", dark: "#35343E" },
  { name: "surface-variant", cssVar: "--surface-variant", light: "#E3E0F4", dark: "#464555" },
  { name: "outline-variant", cssVar: "--outline-variant", light: "#C7C4D8", dark: "#464555" },
  { name: "outline", cssVar: "--outline", light: "#777587", dark: "#918FA1" },
];

const TYPE_SCALE = [
  { token: "display-lg", className: "type-display-lg", meta: "Red Hat Display · 40px / 48px · 700 · -0.5px", sampleEn: "Everyday Essentials, Delivered.", sampleHi: "दैनिक ज़रूरतें, आपके द्वार।" },
  { token: "headline-lg", className: "type-headline-lg", meta: "Red Hat Display · 32px / 40px · 700 · -0.25px", sampleEn: "Kitchen & Dining Collection", sampleHi: "रसोई और डाइनिंग संग्रह" },
  { token: "headline-md", className: "type-headline-md", meta: "Red Hat Display · 24px / 32px · 600 · -0.15px", sampleEn: "Top Picks for Your Home", sampleHi: "आपके घर के लिए श्रेष्ठ विकल्प" },
  { token: "title-lg", className: "type-title-lg", meta: "Red Hat Display · 20px / 28px · 600 · 0px", sampleEn: "Handcrafted Ceramic Kettle", sampleHi: "हस्तनिर्मित सिरेमिक केतली" },
  { token: "title-md", className: "type-title-md", meta: "Instrument Sans · 16px / 24px · 600 · 0px", sampleEn: "Stainless Steel Spice Box", sampleHi: "स्टेनलेस स्टील मसाला डिब्बा" },
  { token: "body-lg", className: "type-body-lg", meta: "Instrument Sans · 16px / 24px · 400 · 0px", sampleEn: "Free same-day delivery on orders above ₹499 across metro cities.", sampleHi: "प्रमुख शहरों में ₹499 से अधिक के ऑर्डर पर उसी दिन मुफ़्त डिलीवरी।" },
  { token: "body-md", className: "type-body-md", meta: "Instrument Sans · 14px / 22px · 400 · 0px", sampleEn: "7 airtight steel containers with a see-through lid for daily spices.", sampleHi: "रोज़ाना के मसालों के लिए पारदर्शी ढक्कन के साथ 7 एयरटाइट स्टील कटोरी।" },
  { token: "body-sm", className: "type-body-sm", meta: "Instrument Sans · 12px / 18px · 400 · 0.1px", sampleEn: "Inclusive of all taxes · 7-day easy return", sampleHi: "सभी करों सहित · 7 दिन में आसान वापसी" },
  { token: "label-lg", className: "type-label-lg", meta: "Instrument Sans · 14px / 20px · 600 · 0.1px", sampleEn: "Add to cart · ₹1,499", sampleHi: "कार्ट में जोड़ें · ₹1,499" },
  { token: "label-md", className: "type-label-md", meta: "Instrument Sans · 12px / 16px · 600 · 0.2px", sampleEn: "IN STOCK", sampleHi: "स्टॉक में" },
  { token: "label-sm", className: "type-label-sm", meta: "Red Hat Mono · 12px / 16px · 500 · 0.3px", sampleEn: "SKU-SMN-208 · ORD-84920", sampleHi: "SKU-SMN-208 · ORD-84920" },
];

const SPACING_TOKENS = [
  { name: "gutter-xs", px: 4 },
  { name: "gutter-sm", px: 8 },
  { name: "gutter-md", px: 16 },
  { name: "gutter-lg", px: 24 },
  { name: "gutter-xl", px: 32 },
  { name: "section", px: 48 },
];

const RADIUS_TOKENS = [
  { name: "sm", px: "4px", cls: "rounded-[4px]" },
  { name: "DEFAULT", px: "8px", cls: "rounded-[8px]" },
  { name: "md", px: "12px", cls: "rounded-[12px]" },
  { name: "lg", px: "16px", cls: "rounded-[16px]" },
  { name: "xl", px: "24px", cls: "rounded-[24px]" },
  { name: "full", px: "9999px", cls: "rounded-full" },
];

export default function DesignSystemShowcase() {
  const [lang, setLang] = useState<Lang>("en");
  const [theme, setTheme] = useState<Theme>("light");
  const [sortBy, setSortBy] = useState<"relevance" | "price" | "rating">("relevance");
  const [payment, setPayment] = useState<"upi" | "cod">("upi");
  const [sameDay, setSameDay] = useState(true);
  const [codFilter, setCodFilter] = useState(false);
  const [whatsappToggle, setWhatsappToggle] = useState(true);
  const [expressToggle, setExpressToggle] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);
  const [cartCount, setCartCount] = useState(2);

  const t = COPY[lang];

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.lang = lang;
  }, [theme, lang]);

  const handleAddToCart = () => {
    setCartCount((c) => c + 1);
    setToastOpen(false);
    requestAnimationFrame(() => setToastOpen(true));
  };

  return (
    <ToastProvider swipeDirection="right" duration={3000}>
      <div className="min-h-screen bg-background text-on-background">
        {/* Sticky Solid Header (No backdrop blur per Samaan spec) */}
        <header className="sticky top-0 z-30 border-b border-outline-variant bg-surface">
          <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-4 py-3 md:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-[8px] bg-primary text-on-primary font-display text-[20px] font-bold">
                S
              </div>
              <div className="flex items-center gap-2">
                <span className="type-title-lg text-on-surface">{t.brand}</span>
                <Badge variant="status" tone="primary">
                  {t.subtitle}
                </Badge>
              </div>
            </div>

            <nav aria-label="Sections" className="hidden lg:flex items-center gap-6">
              <a href="#colors" className="type-label-lg text-on-surface-variant hover:text-primary samaan-transition-state">
                {t.navColors}
              </a>
              <a href="#typography" className="type-label-lg text-on-surface-variant hover:text-primary samaan-transition-state">
                {t.navType}
              </a>
              <a href="#layout" className="type-label-lg text-on-surface-variant hover:text-primary samaan-transition-state">
                {t.navLayout}
              </a>
              <a href="#components" className="type-label-lg text-on-surface-variant hover:text-primary samaan-transition-state">
                {t.navComponents}
              </a>
            </nav>

            <div className="flex items-center gap-2">
              <div
                role="group"
                aria-label="Language switcher"
                className="inline-flex rounded-[8px] border border-outline-variant bg-surface-container-low p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setLang("en")}
                  className={`min-h-[36px] rounded-[6px] px-3 type-label-md samaan-transition-state cursor-pointer ${
                    lang === "en"
                      ? "bg-primary text-on-primary"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLang("hi")}
                  className={`min-h-[36px] rounded-[6px] px-3 type-label-md samaan-transition-state cursor-pointer ${
                    lang === "hi"
                      ? "bg-primary text-on-primary"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  हिं
                </button>
              </div>

              <Button
                variant="secondary"
                onClick={() => setTheme((prev) => (prev === "light" ? "dark" : "light"))}
                aria-label="Toggle color theme"
              >
                {theme === "light" ? "☾ Dark" : "☀ Light"}
              </Button>

              <Modal open={drawerOpen} onOpenChange={setDrawerOpen}>
                <ModalTrigger asChild>
                  <Button variant="primary">
                    <span>{lang === "en" ? "Cart" : "कार्ट"}</span>
                    <span className="inline-flex min-w-[20px] h-5 items-center justify-center rounded-full bg-on-primary px-1.5 type-label-md text-primary tabular-nums">
                      {cartCount}
                    </span>
                  </Button>
                </ModalTrigger>
                <ModalDrawerContent>
                  <div className="flex items-center justify-between border-b border-outline-variant pb-4">
                    <ModalTitle>{t.drawerTitle}</ModalTitle>
                    <ModalClose asChild>
                      <Button variant="icon" aria-label="Close drawer">
                        ✕
                      </Button>
                    </ModalClose>
                  </div>
                  <div className="flex-1 py-6">
                    <div className="flex items-center justify-between">
                      <span className="type-body-md text-on-surface-variant">{t.subtotal}</span>
                      <span className="type-title-md text-on-surface tabular-nums">₹2,398</span>
                    </div>
                  </div>
                  <ModalClose asChild>
                    <Button variant="primary" className="w-full">
                      {t.checkout}
                    </Button>
                  </ModalClose>
                </ModalDrawerContent>
              </Modal>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1280px] px-4 py-12 md:px-6 space-y-12">
          {/* Hero */}
          <section className="rounded-[16px] border border-outline-variant bg-surface-container-low p-6 md:p-8">
            <Badge variant="status" tone="primary">
              {t.heroBadge}
            </Badge>
            <h1 className="mt-4 max-w-3xl type-display-lg text-on-surface">{t.heroTitle}</h1>
            <p className="mt-3 max-w-2xl type-body-lg text-on-surface-variant">{t.heroDesc}</p>
          </section>

          {/* 1. Colors */}
          <section id="colors" className="space-y-6">
            <div>
              <h2 className="type-headline-lg text-on-surface">{t.colorsTitle}</h2>
              <p className="mt-2 max-w-3xl type-body-md text-on-surface-variant">{t.colorsDesc}</p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 md:gap-6">
              {COLOR_SWATCHES.map((swatch) => (
                <div
                  key={swatch.name}
                  className="overflow-hidden rounded-[12px] border border-outline-variant bg-surface-container-lowest"
                >
                  <div
                    className="flex h-20 items-end justify-between p-4"
                    style={{
                      backgroundColor: `var(${swatch.cssVar})`,
                      color: `var(${swatch.onVar})`,
                    }}
                  >
                    <span className="type-label-lg">{swatch.name}</span>
                    <span className="type-label-sm">
                      {theme === "light" ? swatch.light : swatch.dark}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3 type-body-sm text-on-surface-variant">
                    <code>var({swatch.cssVar})</code>
                    <code>var({swatch.onVar})</code>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 md:gap-6">
              {SURFACE_SWATCHES.map((surface) => (
                <div
                  key={surface.name}
                  className="rounded-[12px] border border-outline-variant bg-surface-container-lowest p-3"
                >
                  <div
                    className="h-14 rounded-[8px] border border-outline-variant"
                    style={{ backgroundColor: `var(${surface.cssVar})` }}
                  />
                  <p className="mt-2.5 type-label-md text-on-surface">{surface.name}</p>
                  <p className="mt-0.5 type-label-sm text-on-surface-variant">
                    {theme === "light" ? surface.light : surface.dark}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 2. Typography */}
          <section id="typography" className="space-y-6">
            <div>
              <h2 className="type-headline-lg text-on-surface">{t.typeTitle}</h2>
              <p className="mt-2 max-w-3xl type-body-md text-on-surface-variant">{t.typeDesc}</p>
            </div>

            <div className="divide-y divide-outline-variant rounded-[12px] border border-outline-variant bg-surface-container-lowest">
              {TYPE_SCALE.map((item) => (
                <div
                  key={item.token}
                  className="grid grid-cols-1 gap-3 p-4 md:grid-cols-12 md:items-center md:gap-6 md:p-6"
                >
                  <div className="md:col-span-4">
                    <span className="inline-block rounded-[4px] bg-surface-container px-2 py-0.5 type-label-sm text-on-surface">
                      {item.token}
                    </span>
                    <p className="mt-1.5 type-body-sm text-on-surface-variant">{item.meta}</p>
                  </div>
                  <div className="md:col-span-8">
                    <p className={`${item.className} text-on-surface`}>
                      {lang === "en" ? item.sampleEn : item.sampleHi}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 3. Layout, Spacing & Shapes */}
          <section id="layout" className="space-y-6">
            <div>
              <h2 className="type-headline-lg text-on-surface">{t.layoutTitle}</h2>
              <p className="mt-2 max-w-3xl type-body-md text-on-surface-variant">{t.layoutDesc}</p>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card className="p-6 space-y-4">
                <h3 className="type-title-lg text-on-surface">8px Spacing Grid</h3>
                <div className="space-y-3">
                  {SPACING_TOKENS.map((sp) => (
                    <div key={sp.name} className="flex items-center gap-4">
                      <span className="w-24 type-label-sm text-on-surface-variant">{sp.name}</span>
                      <div className="h-4 rounded-[4px] bg-primary" style={{ width: `${sp.px * 3}px` }} />
                      <span className="type-label-sm text-on-surface tabular-nums">{sp.px}px</span>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-6 space-y-4">
                <h3 className="type-title-lg text-on-surface">Shape &amp; Corner Radius</h3>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {RADIUS_TOKENS.map((rad) => (
                    <div
                      key={rad.name}
                      className={`flex h-20 flex-col items-center justify-center border border-outline-variant bg-surface-container-low p-3 ${rad.cls}`}
                    >
                      <span className="type-label-md text-on-surface">{rad.name}</span>
                      <span className="type-label-sm text-on-surface-variant">{rad.px}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </section>

          {/* 4. Radix React Component Library */}
          <section id="components" className="space-y-8">
            <div>
              <h2 className="type-headline-lg text-on-surface">{t.componentsTitle}</h2>
              <p className="mt-2 max-w-3xl type-body-md text-on-surface-variant">{t.componentsDesc}</p>
            </div>

            {/* Buttons & Badges */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card className="p-6 space-y-4">
                <h3 className="type-title-md text-on-surface">Button (Radix Slot)</h3>
                <div className="flex flex-wrap items-center gap-3">
                  <Button variant="primary" onClick={handleAddToCart}>
                    {t.addToCart}
                  </Button>
                  <Button variant="secondary">{t.saveLater}</Button>
                  <Button variant="primary" disabled>
                    {t.outOfStock}
                  </Button>
                  <Button variant="icon" aria-label="Wishlist">
                    ♡
                  </Button>
                </div>
              </Card>

              <Card className="p-6 space-y-4">
                <h3 className="type-title-md text-on-surface">Badge</h3>
                <div className="flex flex-wrap items-center gap-4">
                  <Badge variant="numeric">{cartCount}</Badge>
                  <Badge variant="status" tone="primary">
                    {t.inStock}
                  </Badge>
                  <Badge variant="dot" tone="success">
                    {t.delivered}
                  </Badge>
                </div>
              </Card>
            </div>

            {/* Cards Grid */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 md:gap-6">
              <Card>
                <CardMedia>
                  <span className="type-label-sm text-on-surface-variant">SKU-SMN-104</span>
                </CardMedia>
                <CardTitle>{t.product1Title}</CardTitle>
                <CardDescription>{t.product1Sub}</CardDescription>
                <p className="mt-3 type-title-md text-on-surface tabular-nums">₹1,499</p>
              </Card>

              <Card className="flex flex-col">
                <CardMedia>
                  <span className="type-label-sm text-on-surface-variant">SKU-SMN-208</span>
                </CardMedia>
                <div className="flex-1">
                  <Badge variant="status" tone="secondary">
                    {t.categoryKitchen}
                  </Badge>
                  <CardTitle className="mt-2">{t.product2Title}</CardTitle>
                  <CardDescription>{t.product2Sub}</CardDescription>
                </div>
                <CardFooter>
                  <span className="type-title-md text-on-surface tabular-nums">₹899</span>
                  <Button variant="primary" onClick={handleAddToCart}>
                    {t.addToCart}
                  </Button>
                </CardFooter>
              </Card>

              <Card interactive className="flex flex-col justify-between">
                <CardMedia className="text-primary">
                  <span className="type-headline-md">⌂</span>
                </CardMedia>
                <div>
                  <CardTitle>{t.categoryElectronics}</CardTitle>
                  <CardDescription>{t.categoryElectronicsSub}</CardDescription>
                </div>
              </Card>

              <Card interactive className="flex flex-col justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-[8px] bg-primary-container text-on-primary-container type-label-sm">
                  20%
                </div>
                <div className="mt-4">
                  <CardTitle>{t.promoTitle}</CardTitle>
                  <CardDescription>{t.promoSub}</CardDescription>
                </div>
              </Card>
            </div>

            {/* Searchbar, InputField, Tabs & DropdownMenu */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card className="p-6 space-y-4">
                <h3 className="type-title-md text-on-surface">Searchbar &amp; InputField</h3>
                <Searchbar
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  suggestions={[
                    { id: "1", label: t.product1Title, meta: "₹1,499" },
                    { id: "2", label: t.product2Title, meta: "₹899" },
                  ]}
                  onSelectSuggestion={(item) => setSearchQuery(item.label)}
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <InputField
                    label={t.pincodeLabel}
                    hint={t.pincodeHint}
                    inputMode="numeric"
                    placeholder="110001"
                  />
                  <InputField
                    label={t.mobileLabel}
                    prefixNode="+91"
                    type="tel"
                    placeholder="98765 43210"
                    className="tabular-nums"
                  />
                </div>
              </Card>

              <Card className="p-6 space-y-6">
                <div>
                  <h3 className="mb-3 type-title-md text-on-surface">Tabs (Radix Tabs)</h3>
                  <Tabs defaultValue="overview">
                    <TabsList>
                      <TabsTrigger value="overview">{t.tabOverview}</TabsTrigger>
                      <TabsTrigger value="specs">{t.tabSpecs}</TabsTrigger>
                      <TabsTrigger value="reviews">{t.tabReviews}</TabsTrigger>
                    </TabsList>
                    <TabsContent value="overview">
                      <p className="type-body-md text-on-surface-variant">{t.product1Sub}</p>
                    </TabsContent>
                    <TabsContent value="specs">
                      <p className="type-body-md text-on-surface-variant">SKU-SMN-104 · 1.2 L</p>
                    </TabsContent>
                    <TabsContent value="reviews">
                      <p className="type-body-md text-on-surface-variant">4.8 / 5.0 (128)</p>
                    </TabsContent>
                  </Tabs>
                </div>

                <div>
                  <h3 className="mb-3 type-title-md text-on-surface">Dropdown Menu (Radix)</h3>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="secondary">{t.sortButton} ▾</Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                      <DropdownMenuItem
                        active={sortBy === "relevance"}
                        onSelect={() => setSortBy("relevance")}
                      >
                        {t.sortRelevance}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        active={sortBy === "price"}
                        onSelect={() => setSortBy("price")}
                      >
                        {t.sortPrice}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        active={sortBy === "rating"}
                        onSelect={() => setSortBy("rating")}
                      >
                        {t.sortRating}
                      </DropdownMenuItem>
                      <DropdownMenuSub>
                        <DropdownMenuSubTrigger>{t.moreCategories}</DropdownMenuSubTrigger>
                        <DropdownMenuSubContent>
                          <DropdownMenuItem>{t.categoryKitchen}</DropdownMenuItem>
                          <DropdownMenuItem>{t.categoryElectronics}</DropdownMenuItem>
                        </DropdownMenuSubContent>
                      </DropdownMenuSub>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </Card>
            </div>

            {/* Checkbox, RadioGroup, Switch, Modal, AlertModal, Toast */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <Card className="p-6 space-y-5">
                <CheckboxGroup legend={t.deliverySpeed}>
                  <Checkbox
                    label={t.sameDay}
                    checked={sameDay}
                    onCheckedChange={(v) => setSameDay(v === true)}
                  />
                  <Checkbox
                    label={t.cod}
                    checked={codFilter}
                    onCheckedChange={(v) => setCodFilter(v === true)}
                  />
                </CheckboxGroup>

                <fieldset className="space-y-2 border-t border-outline-variant pt-4">
                  <legend className="mb-2 type-label-lg text-on-surface">{t.paymentMethod}</legend>
                  <RadioGroup
                    value={payment}
                    onValueChange={(v) => setPayment(v as "upi" | "cod")}
                  >
                    <RadioItem value="upi" label={t.upiLabel} />
                    <RadioItem value="cod" label={t.cod} />
                  </RadioGroup>
                </fieldset>
              </Card>

              <Card className="p-6 space-y-5">
                <h3 className="type-title-md text-on-surface">Switch (Radix Switch)</h3>
                <Switch
                  label={t.whatsappUpdates}
                  checked={whatsappToggle}
                  onCheckedChange={setWhatsappToggle}
                />
                <Switch
                  label={t.expressAlerts}
                  description={t.expressAlertsDesc}
                  checked={expressToggle}
                  onCheckedChange={setExpressToggle}
                />
              </Card>

              <Card className="p-6 space-y-3">
                <h3 className="type-title-md text-on-surface">Overlays &amp; Toast (Radix)</h3>

                <Modal>
                  <ModalTrigger asChild>
                    <Button variant="secondary" className="w-full">
                      {t.openModal}
                    </Button>
                  </ModalTrigger>
                  <ModalContent>
                    <ModalTitle>{t.modalTitle}</ModalTitle>
                    <ModalDescription>{t.modalDesc}</ModalDescription>
                    <div className="mt-4 rounded-[8px] border border-outline-variant bg-surface-container-low p-4">
                      <p className="type-label-lg text-on-surface">Aarav Sharma · आरव शर्मा</p>
                      <p className="mt-1 type-body-md text-on-surface-variant">
                        42, Indiranagar 100 Feet Rd, Bengaluru 560038
                      </p>
                    </div>
                    <div className="mt-6 flex justify-end gap-3">
                      <ModalClose asChild>
                        <Button variant="secondary">{t.modalCancel}</Button>
                      </ModalClose>
                      <ModalClose asChild>
                        <Button variant="primary">{t.modalConfirm}</Button>
                      </ModalClose>
                    </div>
                  </ModalContent>
                </Modal>

                <AlertModal>
                  <AlertModalTrigger asChild>
                    <Button variant="secondary" className="w-full">
                      {t.openAlert}
                    </Button>
                  </AlertModalTrigger>
                  <AlertModalContent>
                    <AlertModalTitle>{t.alertTitle}</AlertModalTitle>
                    <AlertModalDescription>{t.alertDesc}</AlertModalDescription>
                    <div className="mt-6 flex justify-end gap-3">
                      <AlertModalCancel asChild>
                        <Button variant="secondary">{t.alertKeep}</Button>
                      </AlertModalCancel>
                      <AlertModalAction asChild>
                        <Button variant="primary" className="bg-error text-on-error">
                          {t.alertRemove}
                        </Button>
                      </AlertModalAction>
                    </div>
                  </AlertModalContent>
                </AlertModal>

                <Button variant="primary" className="w-full" onClick={handleAddToCart}>
                  {t.triggerToast}
                </Button>
              </Card>
            </div>
          </section>
        </main>

        <Toast open={toastOpen} onOpenChange={setToastOpen}>
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-success text-on-success type-label-md">
            ✓
          </span>
          <ToastTitle>{t.addedToast}</ToastTitle>
          <ToastAction altText={t.viewCart} onClick={() => setDrawerOpen(true)}>
            {t.viewCart}
          </ToastAction>
        </Toast>
        <ToastViewport />
      </div>
    </ToastProvider>
  );
}
