import type { StoreLang } from "./home-copy";

export const AUTH_COPY: Record<
  StoreLang,
  {
    brandName: string;
    brandTag: string;
    loginPanelHeadline: string;
    loginPanelSub: string;
    loginPerk1: string;
    loginPerk2: string;
    loginPerk3: string;
    regPanelHeadline: string;
    regPanelSub: string;
    regPerk1: string;
    regPerk2: string;
    loginHeading: string;
    loginSub: string;
    regHeading: string;
    regSub: string;
    usernameLabel: string;
    usernamePlaceholder: string;
    usernameErr: string;
    emailLabel: string;
    emailPlaceholder: string;
    emailErr: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    passwordErr: string;
    wrongCredsTitle: string;
    wrongCredsBody: string;
    loginBtn: string;
    loggingInBtn: string;
    createBtn: string;
    creatingBtn: string;
    or: string;
    continueGuest: string;
    noAccount: string;
    createAccountLink: string;
    hasAccount: string;
    loginLink: string;
    hintLen: string;
    hintUpper: string;
    hintNum: string;
    regSuccess: string;
    footerNote: string;
  }
> = {
  en: {
    brandName: "Samaan",
    brandTag: "Everyday Goods",
    loginPanelHeadline: "Everyday essentials, thoughtfully curated.",
    loginPanelSub:
      "Sign in to track your orders, manage saved addresses, and check out faster in English or Hindi.",
    loginPerk1: "Transparent ₹ pricing inclusive of GST",
    loginPerk2: "Seamless English & हिन्दी interface",
    loginPerk3: "Fast delivery across India",
    regPanelHeadline: "Join Samaan in under a minute.",
    regPanelSub:
      "Save your delivery addresses, track every shipment in real time, and switch between English and Hindi anytime.",
    regPerk1: "Save addresses & wishlist across devices",
    regPerk2: "Simple, secure account setup",
    loginHeading: "Log in to Samaan",
    loginSub: "Enter your username and password to continue.",
    regHeading: "Create your account",
    regSub: "Choose a username, email, and strong password.",
    usernameLabel: "Username",
    usernamePlaceholder: "e.g. aarav_sharma",
    usernameErr: "Username must be at least 3 characters.",
    emailLabel: "Email address",
    emailPlaceholder: "name@example.in",
    emailErr: "Enter a valid email address (e.g. priya@example.in).",
    passwordLabel: "Password",
    passwordPlaceholder: "Enter your password",
    passwordErr: "Password is required.",
    wrongCredsTitle: "Incorrect username or password",
    wrongCredsBody: "Please check your credentials and try again.",
    loginBtn: "Log in",
    loggingInBtn: "Logging in...",
    createBtn: "Create account",
    creatingBtn: "Creating account...",
    or: "OR",
    continueGuest: "Continue as guest",
    noAccount: "New to Samaan?",
    createAccountLink: "Create an account",
    hasAccount: "Already have an account?",
    loginLink: "Log in",
    hintLen: "At least 8 characters",
    hintUpper: "At least 1 uppercase letter (A–Z)",
    hintNum: "At least 1 number (0–9)",
    regSuccess: "Account created! Redirecting to log in...",
    footerNote: "WCAG AA Accessible • ₹ INR",
  },
  hi: {
    brandName: "सामान",
    brandTag: "रोज़मर्रा की ज़रूरतें",
    loginPanelHeadline: "रोज़मर्रा की ज़रूरतें, सोच-समझकर चुनी गईं।",
    loginPanelSub:
      "अपने ऑर्डर ट्रैक करने, पते सहेजने और तेज़ी से चेकआउट करने के लिए साइन इन करें।",
    loginPerk1: "जीएसटी सहित पारदर्शी ₹ कीमतें",
    loginPerk2: "सहज अंग्रेज़ी और हिन्दी इंटरफ़ेस",
    loginPerk3: "पूरे भारत में तेज़ डिलीवरी",
    regPanelHeadline: "एक मिनट से भी कम समय में सामान से जुड़ें।",
    regPanelSub:
      "अपने डिलीवरी पते सहेजें, हर ऑर्डर को ट्रैक करें और कभी भी भाषा बदलें।",
    regPerk1: "सभी डिवाइस पर पते और विशलिस्ट सहेजें",
    regPerk2: "सरल और सुरक्षित खाता सेटअप",
    loginHeading: "सामान में लॉग इन करें",
    loginSub: "आगे बढ़ने के लिए अपना यूज़रनेम और पासवर्ड दर्ज करें।",
    regHeading: "अपना खाता बनाएँ",
    regSub: "यूज़रनेम, ईमेल और एक मज़बूत पासवर्ड चुनें।",
    usernameLabel: "यूज़रनेम",
    usernamePlaceholder: "जैसे aarav_sharma",
    usernameErr: "यूज़रनेम कम से कम 3 अक्षरों का होना चाहिए।",
    emailLabel: "ईमेल पता",
    emailPlaceholder: "name@example.in",
    emailErr: "सही ईमेल पता दर्ज करें (जैसे priya@example.in)।",
    passwordLabel: "पासवर्ड",
    passwordPlaceholder: "अपना पासवर्ड दर्ज करें",
    passwordErr: "पासवर्ड आवश्यक है।",
    wrongCredsTitle: "गलत यूज़रनेम या पासवर्ड",
    wrongCredsBody: "कृपया अपनी जानकारी जाँचें और पुनः प्रयास करें।",
    loginBtn: "लॉग इन करें",
    loggingInBtn: "लॉग इन हो रहा है...",
    createBtn: "खाता बनाएँ",
    creatingBtn: "खाता बन रहा है...",
    or: "या",
    continueGuest: "अतिथि के रूप में जारी रखें",
    noAccount: "सामान पर नए हैं?",
    createAccountLink: "नया खाता बनाएँ",
    hasAccount: "पहले से खाता है?",
    loginLink: "लॉग इन करें",
    hintLen: "कम से कम 8 अक्षर",
    hintUpper: "कम से कम 1 बड़ा अक्षर (A–Z)",
    hintNum: "कम से कम 1 संख्या (0–9)",
    regSuccess: "खाता बन गया! लॉग इन पेज पर जा रहे हैं...",
    footerNote: "WCAG AA सुलभ • ₹ INR",
  },
};
