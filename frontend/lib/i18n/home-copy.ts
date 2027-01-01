export type StoreLang = "en" | "hi";

export interface StoreProductItem {
  id: string;
  categoryKey: string;
  titleEn: string;
  titleHi: string;
  descEn: string;
  descHi: string;
  price: number;
  stock?: number;
  mrp?: number;
  badgeEn?: string;
  badgeHi?: string;
  imageUrl?: string;
}

export interface StoreCategoryTile {
  key: string;
  titleEn: string;
  titleHi: string;
  countEn: string;
  countHi: string;
  icon: "devices" | "kitchen" | "apparel" | "desk" | "travel" | "dining";
}

export const STORE_CATEGORIES: StoreCategoryTile[] = [
  {
    key: "electronics",
    titleEn: "Electronics",
    titleHi: "इलेक्ट्रॉनिक्स",
    countEn: "48 items",
    countHi: "48 उत्पाद",
    icon: "devices",
  },
  {
    key: "home",
    titleEn: "Home & Kitchen",
    titleHi: "घर और रसोई",
    countEn: "64 items",
    countHi: "64 उत्पाद",
    icon: "kitchen",
  },
  {
    key: "fashion",
    titleEn: "Apparel & Textiles",
    titleHi: "परिधान और वस्त्र",
    countEn: "92 items",
    countHi: "92 उत्पाद",
    icon: "apparel",
  },
  {
    key: "workspace",
    titleEn: "Study & Desk",
    titleHi: "अध्ययन और डेस्क",
    countEn: "35 items",
    countHi: "35 उत्पाद",
    icon: "desk",
  },
  {
    key: "travel",
    titleEn: "Bags & Travel",
    titleHi: "बैग और यात्रा",
    countEn: "28 items",
    countHi: "28 उत्पाद",
    icon: "travel",
  },
  {
    key: "dining",
    titleEn: "Dining & Serve",
    titleHi: "डाइनिंग और क्रॉकरी",
    countEn: "41 items",
    countHi: "41 उत्पाद",
    icon: "dining",
  },
];

export const FALLBACK_PRODUCTS: StoreProductItem[] = [
  {
    id: "smn-1",
    categoryKey: "home",
    titleEn: "Artisan Filter Coffee Kettle",
    titleHi: "आर्टिसन फ़िल्टर कॉफ़ी केतली",
    descEn: "Brushed stainless steel, 600 ml",
    descHi: "स्टेनलेस स्टील, 600 मिली",
    price: 1499,
    mrp: 1999,
    badgeEn: "25% OFF",
    badgeHi: "25% छूट",
  },
  {
    id: "smn-2",
    categoryKey: "electronics",
    titleEn: "Dhwani Wireless Earbuds Pro",
    titleHi: "ध्वनि वायरलेस ईयरबड्स प्रो",
    descEn: "32-hour battery, active noise cancel",
    descHi: "32 घंटे बैटरी, नॉइज़ कैंसिलेशन",
    price: 2299,
    mrp: 2999,
  },
  {
    id: "smn-3",
    categoryKey: "fashion",
    titleEn: "Handloom Indigo Cotton Kurta",
    titleHi: "हैंडलूम इंडिगो कॉटन कुर्ता",
    descEn: "100% breathable khadi cotton",
    descHi: "100% शुद्ध खादी कॉटन",
    price: 1199,
    mrp: 1599,
    badgeEn: "NEW",
    badgeHi: "नया",
  },
  {
    id: "smn-4",
    categoryKey: "workspace",
    titleEn: "Kiran Oak & Matte Desk Lamp",
    titleHi: "किरण ओक और मैट डेस्क लैंप",
    descEn: "Warm 3-step LED dimmer",
    descHi: "3-स्टेप वार्म एलईडी डिमर",
    price: 1299,
  },
  {
    id: "smn-5",
    categoryKey: "dining",
    titleEn: "Neel Insulated Steel Flask",
    titleHi: "नील इंसुलेटेड स्टील फ़्लास्क",
    descEn: "24-hr cold, 750 ml, leakproof",
    descHi: "24 घंटे ठंडा, 750 मिली, लीकप्रूफ़",
    price: 649,
    mrp: 899,
  },
  {
    id: "smn-6",
    categoryKey: "electronics",
    titleEn: "Taal Compact Bluetooth Speaker",
    titleHi: "ताल कॉम्पैक्ट ब्लूटूथ स्पीकर",
    descEn: "16W room-filling sound, USB-C",
    descHi: "16W दमदार साउंड, USB-C चार्जिंग",
    price: 1899,
    badgeEn: "TOP RATED",
    badgeHi: "लोकप्रिय",
  },
  {
    id: "smn-7",
    categoryKey: "travel",
    titleEn: "Heavy Canvas Market Tote",
    titleHi: "हेवी कैनवास मार्केट टोट बैग",
    descEn: "16 oz cotton, fits 15-inch laptop",
    descHi: "16 औंस कॉटन, 15-इंच लैपटॉप फ़िट",
    price: 499,
    mrp: 699,
  },
  {
    id: "smn-8",
    categoryKey: "dining",
    titleEn: "Jaipur Matte Stoneware Set",
    titleHi: "जयपुर मैट स्टोनवेयर सेट",
    descEn: "4-piece bowl & mug set, microwave safe",
    descHi: "4-पीस कटोरी और मग सेट, माइक्रोवेव सेफ़",
    price: 1249,
    mrp: 1699,
  },
];

export const HOME_COPY = {
  en: {
    brandName: "Samaan",
    brandTag: "Everyday Goods",
    searchPlaceholder: "Search electronics, home, fashion...",
    account: "Account",
    shopByCategory: "Shop by category",
    viewAll: "View all products",
    featuredTitle: "Everyday essentials",
    featuredSub:
      "Curated general merchandise with free delivery across India on orders above ₹499.",
    showAll: "Show all",
    addToCart: "Add to cart",
    addedToCart: "Added",
    addedToastSuffix: "added to cart",
    viewCart: "View cart",
    cartTitle: "Your Cart",
    emptyCart: "Your cart is currently empty.",
    subtotal: "Subtotal",
    checkout: "Proceed to Checkout",
    noResults: "No matching products found.",
    footerTagline:
      "Thoughtfully curated everyday goods, delivered across India with transparent ₹ pricing.",
    footerShop: "Shop",
    footerHelp: "Customer Care",
    footerTrack: "Track your order",
    footerReturns: "Returns & refunds",
    footerShipping: "Shipping information",
    footerContact: "Contact support",
    footerPolicies: "Policies",
    footerPrivacy: "Privacy policy",
    footerTerms: "Terms of service",
    footerGst: "GST & billing",
    copyright: "© 2026 Samaan Retail Pvt. Ltd. All prices inclusive of GST.",
    paymentMethods: "UPI • RuPay • Cards • NetBanking",
  },
  hi: {
    brandName: "सामान",
    brandTag: "रोज़मर्रा की ज़रूरतें",
    searchPlaceholder: "इलेक्ट्रॉनिक्स, घर, कपड़े खोजें...",
    account: "खाता",
    shopByCategory: "श्रेणी के अनुसार खरीदें",
    viewAll: "सभी उत्पाद देखें",
    featuredTitle: "रोज़मर्रा के प्रमुख उत्पाद",
    featuredSub:
      "₹499 से अधिक के ऑर्डर पर पूरे भारत में मुफ़्त डिलीवरी के साथ चुनिंदा उत्पाद।",
    showAll: "सभी दिखाएँ",
    addToCart: "कार्ट में जोड़ें",
    addedToCart: "जोड़ा गया",
    addedToastSuffix: "कार्ट में जोड़ा गया",
    viewCart: "कार्ट देखें",
    cartTitle: "आपका कार्ट",
    emptyCart: "आपका कार्ट अभी खाली है।",
    subtotal: "कुल राशि",
    checkout: "चेकआउट करें",
    noResults: "कोई मिलता-जुलता उत्पाद नहीं मिला।",
    footerTagline:
      "पूरे भारत में पारदर्शी ₹ कीमतों के साथ डिलीवर किए जाने वाले चुनिंदा उत्पाद।",
    footerShop: "खरीदारी",
    footerHelp: "ग्राहक सेवा",
    footerTrack: "ऑर्डर ट्रैक करें",
    footerReturns: "रिटर्न और रिफ़ंड",
    footerShipping: "शिपिंग जानकारी",
    footerContact: "सहायता संपर्क",
    footerPolicies: "नीतियाँ",
    footerPrivacy: "गोपनीयता नीति",
    footerTerms: "सेवा की शर्तें",
    footerGst: "जीएसटी और बिलिंग",
    copyright: "© 2026 सामान रिटेल प्रा. लि. सभी कीमतों में जीएसटी शामिल है।",
    paymentMethods: "UPI • RuPay • कार्ड • नेटबैंकिंग",
  },
} as const;
