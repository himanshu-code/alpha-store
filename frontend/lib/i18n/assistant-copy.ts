import type { StoreLang, StoreProductItem } from "@/lib/i18n/home-copy";

export interface AssistantCopy {
  fabLabel: string;
  fabAriaLabel: string;
  panelTitle: string;
  panelSub: string;
  panelAriaLabel: string;
  newChatLabel: string;
  closeLabel: string;
  tabChat: string;
  tabWelcome: string;
  tabStates: string;
  tabListAria: string;
  uMsg1: string;
  toolSearch: string;
  aMsg1: string;
  inStock: string;
  addBtn: string;
  addedBtn: string;
  uMsg2: string;
  colFeature: string;
  colVega: string;
  colKiran: string;
  rowPrice: string;
  rowWeight: string;
  rowCushion: string;
  uMsg3: string;
  cartCardTitle: (count: number) => string;
  cartCardEmpty: string;
  cartCardSampleHint: string;
  viewCartBtn: string;
  confirmTitle: string;
  confirmSub: (total: string) => string;
  confirmBtn: string;
  cancelBtn: string;
  confirmedNotice: string;
  cancelledNotice: string;
  uMsg4: string;
  orderStatusBadge: string;
  orderStatusDetail: string;
  streamingText: string;
  stopBtn: string;
  stoppedBtn: string;
  welcomeTitle: string;
  welcomeSub: string;
  suggestions: string[];
  guestTitle: string;
  guestDesc: string;
  guestBtn: string;
  errTitle: string;
  errDesc: string;
  retryBtn: string;
  noResTitle: string;
  noResDesc: string;
  inputLabel: string;
  inputPlaceholder: string;
  sendLabel: string;
  defaultReply: string;
}

export const ASSISTANT_COPY: Record<StoreLang, AssistantCopy> = {
  en: {
    fabLabel: "Ask Samaan AI",
    fabAriaLabel: "Open Samaan AI Shopping Assistant",
    panelTitle: "Samaan Assistant",
    panelSub: "Shopping & order help",
    panelAriaLabel: "Samaan AI Shopping Assistant",
    newChatLabel: "New chat",
    closeLabel: "Close assistant",
    tabChat: "Active Chat",
    tabWelcome: "Welcome",
    tabStates: "Guest & Errors",
    tabListAria: "Assistant views",
    uMsg1: "Running shoes under ₹3,000",
    toolSearch: "Searching products…",
    aMsg1: "Here are 2 top picks under ₹3,000 in stock:",
    inStock: "In stock",
    addBtn: "Add",
    addedBtn: "Added",
    uMsg2: "Compare these two",
    colFeature: "Feature",
    colVega: "Vega Pace",
    colKiran: "Kiran Lite",
    rowPrice: "Price",
    rowWeight: "Weight",
    rowCushion: "Cushion",
    uMsg3: "What's in my cart?",
    cartCardTitle: (count) =>
      `Cart Summary (${count} ${count === 1 ? "item" : "items"})`,
    cartCardEmpty: "Your cart is currently empty. Add any product above to start.",
    cartCardSampleHint: "Prices shown before shipping & GST discounts.",
    viewCartBtn: "View cart",
    confirmTitle: "Confirm adding Vega Pace Runners?",
    confirmSub: (total) => `New cart total will be ${total} (incl. GST).`,
    confirmBtn: "Confirm",
    cancelBtn: "Cancel",
    confirmedNotice: "Added Vega Pace Runners to your cart.",
    cancelledNotice: "No changes were made to your cart.",
    uMsg4: "Where is my order?",
    orderStatusBadge: "Shipped",
    orderStatusDetail: "Expected delivery: Sat, 2 Jan 2027 • Bengaluru",
    streamingText:
      "Your package left the Bengaluru hub at 06:30 AM today and is on schedule for tomorrow…",
    stopBtn: "Stop generating",
    stoppedBtn: "Stopped",
    welcomeTitle: "How can I help you shop?",
    welcomeSub: "Ask about products, compare items, or check your order.",
    suggestions: [
      "Running shoes under ₹3,000",
      "Compare these two",
      "What's in my cart?",
      "Where is my order?",
    ],
    guestTitle: "Sign in to check your orders",
    guestDesc: "Log in to view order tracking and saved addresses.",
    guestBtn: "Log in",
    errTitle: "Connection interrupted",
    errDesc: "Couldn't reach Samaan Assistant. Please try again.",
    retryBtn: "Retry",
    noResTitle: "No products matched",
    noResDesc: "Try a broader budget or different category.",
    inputLabel: "Message Samaan Assistant",
    inputPlaceholder: "Ask about products, cart, or orders...",
    sendLabel: "Send message",
    defaultReply:
      "I can help you find products, compare options, review your cart, or track orders. Try asking about items under ₹3,000 or checking your cart!",
  },
  hi: {
    fabLabel: "सामान AI से पूछें",
    fabAriaLabel: "सामान AI खरीदारी सहायक खोलें",
    panelTitle: "सामान सहायक",
    panelSub: "खरीदारी और ऑर्डर सहायता",
    panelAriaLabel: "सामान AI खरीदारी सहायक",
    newChatLabel: "नई चैट",
    closeLabel: "सहायक बंद करें",
    tabChat: "सक्रिय चैट",
    tabWelcome: "स्वागत",
    tabStates: "अतिथि और त्रुटि",
    tabListAria: "सहायक दृश्य",
    uMsg1: "₹3,000 से कम के रनिंग शूज़",
    toolSearch: "उत्पाद खोजे जा रहे हैं…",
    aMsg1: "₹3,000 से कम के 2 बेहतरीन विकल्प स्टॉक में हैं:",
    inStock: "स्टॉक में",
    addBtn: "जोड़ें",
    addedBtn: "जोड़ा गया",
    uMsg2: "इन दोनों की तुलना करें",
    colFeature: "विशेषता",
    colVega: "Vega Pace",
    colKiran: "Kiran Lite",
    rowPrice: "कीमत",
    rowWeight: "वज़न",
    rowCushion: "कुशन",
    uMsg3: "मेरे कार्ट में क्या है?",
    cartCardTitle: (count) => `कार्ट सारांश (${count} आइटम)`,
    cartCardEmpty: "आपका कार्ट अभी खाली है। शुरू करने के लिए ऊपर से कोई उत्पाद जोड़ें।",
    cartCardSampleHint: "शिपिंग और GST छूट से पहले की कीमतें।",
    viewCartBtn: "कार्ट देखें",
    confirmTitle: "Vega Pace Runners जोड़ने की पुष्टि करें?",
    confirmSub: (total) => `नया कुल योग ${total} (GST सहित) होगा।`,
    confirmBtn: "पुष्टि करें",
    cancelBtn: "रद्द करें",
    confirmedNotice: "Vega Pace Runners आपके कार्ट में जोड़ दिया गया है।",
    cancelledNotice: "आपके कार्ट में कोई बदलाव नहीं किया गया।",
    uMsg4: "मेरा ऑर्डर कहाँ है?",
    orderStatusBadge: "भेज दिया गया",
    orderStatusDetail: "अनुमानित डिलीवरी: शनिवार, 2 जन 2027 • बेंगलुरु",
    streamingText:
      "आपका पैकेज आज सुबह 06:30 बजे बेंगलुरु हब से निकला है और कल समय पर पहुंचेगा…",
    stopBtn: "रोकें",
    stoppedBtn: "रुका हुआ",
    welcomeTitle: "मैं आपकी क्या मदद कर सकता हूँ?",
    welcomeSub: "उत्पाद खोजें, तुलना करें या अपना ऑर्डर ट्रैक करें।",
    suggestions: [
      "₹3,000 से कम के रनिंग शूज़",
      "इन दोनों की तुलना करें",
      "मेरे कार्ट में क्या है?",
      "मेरा ऑर्डर कहाँ है?",
    ],
    guestTitle: "ऑर्डर देखने के लिए साइन इन करें",
    guestDesc: "ऑर्डर ट्रैकिंग और पते देखने के लिए लॉग इन करें।",
    guestBtn: "लॉग इन करें",
    errTitle: "कनेक्शन बाधित हुआ",
    errDesc: "सहायक से संपर्क नहीं हो सका। कृपया पुनः प्रयास करें।",
    retryBtn: "पुनः प्रयास",
    noResTitle: "कोई उत्पाद नहीं मिला",
    noResDesc: "कृपया अलग बजट या श्रेणी आज़माएं।",
    inputLabel: "सामान सहायक को संदेश भेजें",
    inputPlaceholder: "उत्पाद, कार्ट या ऑर्डर के बारे में पूछें...",
    sendLabel: "संदेश भेजें",
    defaultReply:
      "मैं उत्पाद खोजने, तुलना करने, कार्ट देखने या ऑर्डर ट्रैक करने में मदद कर सकता हूँ। कृपया ₹3,000 से कम के उत्पाद या अपने कार्ट के बारे में पूछें!",
  },
};

export const ASSISTANT_RECOMMENDED_PRODUCTS: StoreProductItem[] = [
  {
    id: "ai-shoe-vega",
    categoryKey: "fashion",
    titleEn: "Vega Pace Runners",
    titleHi: "वेगा पेस रनर्स",
    descEn: "Lightweight EVA foam running shoes built for everyday road miles.",
    descHi: "रोज़ाना दौड़ने के लिए हल्के EVA फोम रनिंग शूज़।",
    price: 2499,
    stock: 14,
  },
  {
    id: "ai-shoe-kiran",
    categoryKey: "fashion",
    titleEn: "Kiran Stride Lite",
    titleHi: "किरण स्ट्राइड लाइट",
    descEn: "Dual-density cushioned trainers engineered for tempo comfort.",
    descHi: "तेज़ दौड़ और आराम के लिए डुअल-डेंसिटी कुशन शूज़।",
    price: 2899,
    stock: 9,
  },
];
