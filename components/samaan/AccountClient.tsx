"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Badge,
  Button,
  Card,
  InputField,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui";
import { formatInr, useCart } from "@/components/samaan/CartProvider";
import { StorefrontHeader } from "@/components/samaan/StorefrontHeader";

interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
}

interface DemoOrder {
  id: string;
  date: string;
  statusEn: string;
  statusHi: string;
  tone: "primary" | "success" | "error";
  step: number;
  total: number;
  items: Array<{ nameEn: string; nameHi: string; qty: number; price: number }>;
}

const DEMO_ORDERS: DemoOrder[] = [
  {
    id: "#SMN-2026-8419",
    date: "30 Dec 2026",
    statusEn: "Shipped",
    statusHi: "भेजा गया",
    tone: "primary",
    step: 3,
    total: 4497,
    items: [
      {
        nameEn: "Artisan Filter Coffee Kettle",
        nameHi: "आर्टिसन फ़िल्टर कॉफ़ी केतली",
        qty: 1,
        price: 1499,
      },
      {
        nameEn: "Dhwani Wireless Earbuds Pro",
        nameHi: "ध्वनि वायरलेस ईयरबड्स प्रो",
        qty: 1,
        price: 2299,
      },
      {
        nameEn: "Handloom Indigo Cotton Kurta",
        nameHi: "हैंडलूम इंडिगो कॉटन कुर्ता",
        qty: 1,
        price: 699,
      },
    ],
  },
  {
    id: "#SMN-2026-7902",
    date: "14 Dec 2026",
    statusEn: "Delivered",
    statusHi: "डिलीवर हो गया",
    tone: "success",
    step: 4,
    total: 1799,
    items: [
      {
        nameEn: "Taal Compact Bluetooth Speaker",
        nameHi: "ताल कॉम्पैक्ट ब्लूटूथ स्पीकर",
        qty: 1,
        price: 1799,
      },
    ],
  },
  {
    id: "#SMN-2026-7114",
    date: "02 Nov 2026",
    statusEn: "Cancelled",
    statusHi: "रद्द किया गया",
    tone: "error",
    step: 1,
    total: 849,
    items: [
      {
        nameEn: "Neel Insulated Steel Flask",
        nameHi: "नील इंसुलेटेड स्टील फ़्लास्क",
        qty: 1,
        price: 849,
      },
    ],
  },
];

const ACCOUNT_COPY = {
  en: {
    pageTitle: "My Account",
    pageSub: "Manage orders, saved addresses, and sign-in preferences",
    tabOrders: "Orders & Detail",
    tabProfile: "Profile & Addresses",
    tabAuth: "Login / Register",
    orderHistory: "Order History",
    orderDetail: "Order Detail",
    steps: ["Ordered", "Packed", "Shipped", "Delivered"],
    itemsSuffix: "items",
    profileTitle: "Profile",
    signedInAs: "Signed in as",
    notSignedIn: "You are browsing as a guest.",
    signIn: "Log in",
    register: "Create account",
    signOut: "Sign out",
    savedAddresses: "Saved Addresses",
    addAddressTitle: "Add a New Address",
    fullName: "Full Name",
    streetAddr: "Street & Area",
    pincode: "PIN Code",
    saveAddr: "Save Address",
    authCardTitle: "Account Access",
    authCardDesc:
      "Sign in to sync your saved addresses and track orders across devices.",
  },
  hi: {
    pageTitle: "मेरा खाता",
    pageSub: "ऑर्डर, सहेजे गए पते और साइन-इन प्राथमिकताएं प्रबंधित करें",
    tabOrders: "ऑर्डर और विवरण",
    tabProfile: "प्रोफ़ाइल और पते",
    tabAuth: "लॉग इन / रजिस्टर",
    orderHistory: "ऑर्डर इतिहास",
    orderDetail: "ऑर्डर विवरण",
    steps: ["ऑर्डर हुआ", "पैक हुआ", "भेजा गया", "डिलीवर"],
    itemsSuffix: "उत्पाद",
    profileTitle: "प्रोफ़ाइल",
    signedInAs: "साइन इन:",
    notSignedIn: "आप अतिथि के रूप में ब्राउज़ कर रहे हैं।",
    signIn: "लॉग इन करें",
    register: "खाता बनाएँ",
    signOut: "साइन आउट",
    savedAddresses: "सहेजे गए पते",
    addAddressTitle: "नया पता जोड़ें",
    fullName: "पूरा नाम",
    streetAddr: "गली और क्षेत्र",
    pincode: "पिन कोड",
    saveAddr: "पता सहेजें",
    authCardTitle: "खाता एक्सेस",
    authCardDesc:
      "सभी डिवाइस पर पते सहेजने और ऑर्डर ट्रैक करने के लिए साइन इन करें।",
  },
} as const;

export default function AccountClient() {
  const router = useRouter();
  const { lang } = useCart();
  const t = ACCOUNT_COPY[lang];

  const [selectedOrderId, setSelectedOrderId] = useState(DEMO_ORDERS[0].id);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [addresses, setAddresses] = useState([
    {
      id: "home",
      tag: "HOME",
      name: "Aarav Sharma",
      line: "Flat 402, Indiranagar 12th Main, Bengaluru — 560038",
    },
    {
      id: "work",
      tag: "WORK",
      name: "Aarav Sharma",
      line: "Tower B, MG Road Business Park, Bengaluru — 560001",
    },
  ]);
  const [newAddrName, setNewAddrName] = useState("");
  const [newAddrLine, setNewAddrLine] = useState("");
  const [newAddrPin, setNewAddrPin] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { user?: AuthUser } | null) => {
        if (active && data?.user) setUser(data.user);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingUser(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.refresh();
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddrName.trim() || !newAddrLine.trim() || !/^\d{6}$/.test(newAddrPin.trim())) {
      return;
    }
    setAddresses((prev) => [
      {
        id: `addr-${Date.now()}`,
        tag: "SAVED",
        name: newAddrName.trim(),
        line: `${newAddrLine.trim()} — ${newAddrPin.trim()}`,
      },
      ...prev,
    ]);
    setNewAddrName("");
    setNewAddrLine("");
    setNewAddrPin("");
  };

  const selectedOrder =
    DEMO_ORDERS.find((o) => o.id === selectedOrderId) ?? DEMO_ORDERS[0];

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-surface">
      <StorefrontHeader />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 md:px-6 py-8 flex flex-col gap-8">
        <Tabs defaultValue="orders">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant pb-4">
            <div>
              <h1 className="type-headline-lg text-on-surface">{t.pageTitle}</h1>
              <p className="type-body-md text-on-surface-variant">{t.pageSub}</p>
            </div>

            <TabsList variant="pill">
              <TabsTrigger variant="pill" value="orders">
                {t.tabOrders}
              </TabsTrigger>
              <TabsTrigger variant="pill" value="profile">
                {t.tabProfile}
              </TabsTrigger>
              <TabsTrigger variant="pill" value="auth">
                {t.tabAuth}
              </TabsTrigger>
            </TabsList>
          </div>

          {/* TAB 1: ORDERS & DETAIL */}
          <TabsContent value="orders">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 flex flex-col gap-3">
                <h2 className="type-headline-md text-on-surface">
                  {t.orderHistory}
                </h2>
                {DEMO_ORDERS.map((order) => {
                  const active = order.id === selectedOrder.id;
                  return (
                    <button
                      key={order.id}
                      type="button"
                      onClick={() => setSelectedOrderId(order.id)}
                      className={`text-left p-4 rounded-[12px] border flex flex-col gap-1.5 samaan-transition-state cursor-pointer ${
                        active
                          ? "border-2 border-primary bg-primary-container/20"
                          : "border-outline-variant bg-surface-container-lowest hover:border-outline"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="type-title-md text-on-surface tabular-nums">
                          {order.id}
                        </span>
                        <Badge variant="status" tone={order.tone}>
                          {lang === "en" ? order.statusEn : order.statusHi}
                        </Badge>
                      </div>
                      <p className="type-body-sm text-on-surface-variant">
                        {order.date} • {order.items.length} {t.itemsSuffix}
                      </p>
                      <p className="type-title-md text-on-surface tabular-nums">
                        {formatInr(order.total)}
                      </p>
                    </button>
                  );
                })}
              </div>

              <Card className="lg:col-span-7 p-6 flex flex-col gap-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant pb-4">
                  <div>
                    <span className="type-label-md text-on-surface-variant">
                      {t.orderDetail}
                    </span>
                    <h2 className="type-headline-md text-on-surface tabular-nums">
                      {selectedOrder.id}
                    </h2>
                  </div>
                  <Badge variant="status" tone={selectedOrder.tone}>
                    {lang === "en"
                      ? selectedOrder.statusEn
                      : selectedOrder.statusHi}
                  </Badge>
                </div>

                {/* Status Stepper */}
                <div className="grid grid-cols-4 gap-2 text-center">
                  {t.steps.map((label, idx) => {
                    const done = idx + 1 <= selectedOrder.step;
                    return (
                      <div
                        key={label}
                        className="flex flex-col items-center gap-1.5"
                      >
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center type-label-md ${
                            done
                              ? "bg-primary text-on-primary"
                              : "border border-outline-variant bg-surface-container-low text-on-surface-variant"
                          }`}
                        >
                          {done ? "✓" : idx + 1}
                        </div>
                        <span
                          className={`type-label-sm ${
                            done ? "text-on-surface" : "text-on-surface-variant"
                          }`}
                        >
                          {label}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Items */}
                <div className="divide-y divide-outline-variant border-t border-outline-variant">
                  {selectedOrder.items.map((item) => (
                    <div
                      key={item.nameEn}
                      className="py-3 flex items-center justify-between gap-4"
                    >
                      <div>
                        <p className="type-title-md text-on-surface">
                          {lang === "en" ? item.nameEn : item.nameHi}
                        </p>
                        <p className="type-body-sm text-on-surface-variant tabular-nums">
                          Qty: {item.qty}
                        </p>
                      </div>
                      <span className="type-title-md text-on-surface tabular-nums">
                        {formatInr(item.price)}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* TAB 2: PROFILE & ADDRESSES */}
          <TabsContent value="profile">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <Card className="lg:col-span-5 p-6 flex flex-col gap-4">
                <h2 className="type-headline-md text-on-surface">
                  {t.profileTitle}
                </h2>
                {loadingUser ? (
                  <div className="h-20 rounded-[8px] bg-surface-container-low animate-pulse" />
                ) : user ? (
                  <div className="flex flex-col gap-3">
                    <p className="type-body-sm text-on-surface-variant">
                      {t.signedInAs}
                    </p>
                    <p className="type-title-lg text-on-surface">
                      {user.firstName
                        ? `${user.firstName} ${user.lastName ?? ""}`
                        : user.username}
                    </p>
                    <p className="type-body-md text-on-surface-variant">
                      {user.email}
                    </p>
                    <Button
                      variant="secondary"
                      onClick={handleLogout}
                      className="w-fit mt-2"
                    >
                      {t.signOut}
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    <p className="type-body-md text-on-surface-variant">
                      {t.notSignedIn}
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <Button asChild variant="primary">
                        <Link href="/login">{t.signIn}</Link>
                      </Button>
                      <Button asChild variant="secondary">
                        <Link href="/register">{t.register}</Link>
                      </Button>
                    </div>
                  </div>
                )}
              </Card>

              <Card className="lg:col-span-7 p-6 flex flex-col gap-6">
                <h2 className="type-headline-md text-on-surface">
                  {t.savedAddresses}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className="p-4 rounded-[12px] border border-outline-variant bg-surface-container-low flex flex-col gap-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="type-title-md text-on-surface">
                          {addr.name}
                        </span>
                        <Badge variant="status" tone="primary">
                          {addr.tag}
                        </Badge>
                      </div>
                      <p className="type-body-sm text-on-surface-variant">
                        {addr.line}
                      </p>
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={handleAddAddress}
                  className="pt-4 border-t border-outline-variant grid grid-cols-1 md:grid-cols-3 gap-4 items-end"
                >
                  <InputField
                    label={t.fullName}
                    value={newAddrName}
                    onChange={(e) => setNewAddrName(e.target.value)}
                    placeholder="Priya Nair"
                  />
                  <InputField
                    label={t.streetAddr}
                    value={newAddrLine}
                    onChange={(e) => setNewAddrLine(e.target.value)}
                    placeholder="Koramangala, Bengaluru"
                  />
                  <div className="flex gap-2 items-end">
                    <div className="flex-1">
                      <InputField
                        label={t.pincode}
                        value={newAddrPin}
                        onChange={(e) => setNewAddrPin(e.target.value)}
                        placeholder="560034"
                      />
                    </div>
                    <Button type="submit" variant="primary">
                      {t.saveAddr}
                    </Button>
                  </div>
                </form>
              </Card>
            </div>
          </TabsContent>

          {/* TAB 3: LOGIN / REGISTER */}
          <TabsContent value="auth">
            <Card className="max-w-lg p-6 flex flex-col gap-4">
              <h2 className="type-headline-md text-on-surface">
                {t.authCardTitle}
              </h2>
              <p className="type-body-md text-on-surface-variant">
                {t.authCardDesc}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button asChild variant="primary">
                  <Link href="/login">{t.signIn}</Link>
                </Button>
                <Button asChild variant="secondary">
                  <Link href="/register">{t.register}</Link>
                </Button>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
