"use client";

import React, { useState } from "react";
import Link from "next/link";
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
import { formatInr } from "@/lib/format";
import {
  selectCartCount,
  selectCartSubtotal,
  useCartStore,
} from "@/lib/store/cart-store";
import { useUiStore } from "@/lib/store/ui-store";
import type { SessionUser } from "@/lib/auth/session";
import { StorefrontHeader } from "@/components/samaan/StorefrontHeader";

type CheckoutStep = "cart" | "checkout" | "confirm";

interface SavedAddress {
  id: string;
  name: string;
  tag: string;
  line: string;
  phone: string;
}

const INITIAL_ADDRESSES: SavedAddress[] = [
  {
    id: "addr-home",
    name: "Aarav Sharma",
    tag: "HOME",
    line: "Flat 402, Indiranagar 12th Main, Bengaluru, Karnataka — 560038",
    phone: "+91 98765 43210",
  },
  {
    id: "addr-work",
    name: "Aarav Sharma",
    tag: "WORK",
    line: "Tower B, MG Road Business Park, Bengaluru, Karnataka — 560001",
    phone: "+91 98765 43210",
  },
];

const CART_COPY = {
  en: {
    pageTitle: "Cart & Checkout",
    pageSubtitle: "Review items, apply coupons, and complete your test order",
    stepCart: (n: number) => `1. Cart (${n})`,
    stepCheckout: "2. Address & Payment",
    stepConfirm: "3. Confirmation",
    emptyTitle: "Your cart is empty",
    emptyDesc: "Add everyday essentials from our catalog to get started.",
    browseProducts: "Browse products",
    inStock: "In Stock",
    remove: "Remove",
    summaryTitle: "Order Summary",
    couponLabel: "Promo / Coupon Code",
    couponPlaceholder: "Enter code (SAMAAN10)",
    apply: "Apply",
    couponApplied: (amt: number) =>
      `SAMAAN10 applied — ${formatInr(amt)} off!`,
    couponInvalid: "Invalid coupon. Try SAMAAN10.",
    subtotal: (n: number) => `Subtotal (${n} items)`,
    discount: "Coupon Discount (SAMAAN10)",
    delivery: "Delivery",
    free: "FREE",
    total: "Total (incl. GST)",
    totalPayable: "Total Payable",
    proceedCheckout: "Proceed to Checkout",
    selectAddress: "1. Delivery Address",
    addNewAddress: "Or Add a New Address",
    fullName: "Full Name",
    phone: "Mobile Number",
    streetAddr: "House No., Street & Area",
    pincode: "PIN Code",
    city: "City & State",
    saveAddress: "Validate & Save Address",
    errPhone: "Enter a valid 10-digit Indian mobile number",
    errPin: "PIN code must be 6 digits (e.g. 560034)",
    orderReview: "2. Order Review",
    paymentTitle: "3. Test Payment Method",
    testBadge: "SANDBOX / TEST MODE",
    testNotice:
      "This is a simulated test payment gateway. No real bank account, UPI ID, or card will be charged.",
    payUpi: "Test UPI (Simulated Instant Approval)",
    payUpiSub: "success@testupi",
    payCard: "Test RuPay / Visa Card (•••• 4242)",
    payCardSub: "Exp 12/28 • Test OTP: 123456",
    placeOrder: (total: number) => `Place Test Order (${formatInr(total)})`,
    confirmBadge: "TEST ORDER CONFIRMED",
    confirmTitle: "Thank you! Your order is placed.",
    confirmDesc: "Estimated delivery within 2–3 business days",
    deliverTo: "Delivering to",
    paidVia: "Test Payment",
    trackAccount: "Track in Account",
    continueShopping: "Continue Shopping",
    footerCopy: "© 2026 Samaan Retail Pvt. Ltd. All prices inclusive of GST.",
  },
  hi: {
    pageTitle: "कार्ट और चेकआउट",
    pageSubtitle: "उत्पादों की समीक्षा करें, कूपन लागू करें और टेस्ट ऑर्डर पूरा करें",
    stepCart: (n: number) => `1. कार्ट (${n})`,
    stepCheckout: "2. पता और भुगतान",
    stepConfirm: "3. पुष्टि",
    emptyTitle: "आपका कार्ट खाली है",
    emptyDesc: "शुरू करने के लिए हमारे कैटलॉग से उत्पाद जोड़ें।",
    browseProducts: "उत्पाद देखें",
    inStock: "स्टॉक में",
    remove: "हटाएँ",
    summaryTitle: "ऑर्डर सारांश",
    couponLabel: "प्रोमो / कूपन कोड",
    couponPlaceholder: "कोड दर्ज करें (SAMAAN10)",
    apply: "लागू करें",
    couponApplied: (amt: number) =>
      `SAMAAN10 लागू हुआ — ${formatInr(amt)} की छूट!`,
    couponInvalid: "अमान्य कूपन। SAMAAN10 आज़माएँ।",
    subtotal: (n: number) => `उप-योग (${n} उत्पाद)`,
    discount: "कूपन छूट (SAMAAN10)",
    delivery: "डिलीवरी",
    free: "मुफ़्त",
    total: "कुल (जीएसटी सहित)",
    totalPayable: "देय कुल राशि",
    proceedCheckout: "चेकआउट पर जाएँ",
    selectAddress: "1. डिलीवरी पता",
    addNewAddress: "या नया पता जोड़ें",
    fullName: "पूरा नाम",
    phone: "मोबाइल नंबर",
    streetAddr: "मकान नं., गली और क्षेत्र",
    pincode: "पिन कोड",
    city: "शहर और राज्य",
    saveAddress: "पता जाँचें और सहेजें",
    errPhone: "सही 10-अंकीय भारतीय मोबाइल नंबर दर्ज करें",
    errPin: "पिन कोड 6 अंकों का होना चाहिए (जैसे 560034)",
    orderReview: "2. ऑर्डर समीक्षा",
    paymentTitle: "3. टेस्ट भुगतान तरीका",
    testBadge: "सैंडबॉक्स / टेस्ट मोड",
    testNotice:
      "यह एक सिम्युलेटेड टेस्ट पेमेंट गेटवे है। किसी भी बैंक खाते या कार्ड से पैसे नहीं कटेंगे।",
    payUpi: "टेस्ट यूपीआई (तुरंत स्वीकृति)",
    payUpiSub: "success@testupi",
    payCard: "टेस्ट RuPay / Visa कार्ड (•••• 4242)",
    payCardSub: "Exp 12/28 • टेस्ट OTP: 123456",
    placeOrder: (total: number) => `टेस्ट ऑर्डर दें (${formatInr(total)})`,
    confirmBadge: "टेस्ट ऑर्डर की पुष्टि हुई",
    confirmTitle: "धन्यवाद! आपका ऑर्डर दर्ज हो गया है।",
    confirmDesc: "2–3 कार्यदिवसों में अनुमानित डिलीवरी",
    deliverTo: "डिलीवरी पता",
    paidVia: "टेस्ट भुगतान",
    trackAccount: "खाते में ट्रैक करें",
    continueShopping: "खरीदारी जारी रखें",
    footerCopy: "© 2026 सामान रिटेल प्रा. लि. सभी कीमतों में जीएसटी शामिल है।",
  },
} as const;

export interface CartCheckoutClientProps {
  initialUser?: SessionUser | null;
}

export default function CartCheckoutClient({
  initialUser = null,
}: CartCheckoutClientProps) {
  const lang = useUiStore((s) => s.lang);
  const cartItems = useCartStore((s) => s.items);
  const totalCartCount = useCartStore(selectCartCount);
  const subtotal = useCartStore(selectCartSubtotal);
  const updateQty = useCartStore((s) => s.updateQty);
  const removeFromCart = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);
  const t = CART_COPY[lang];

  const [step, setStep] = useState<CheckoutStep>("cart");
  const [couponInput, setCouponInput] = useState("SAMAAN10");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>("SAMAAN10");
  const [couponError, setCouponError] = useState<string | null>(null);

  const [addresses, setAddresses] = useState<SavedAddress[]>(INITIAL_ADDRESSES);
  const [selectedAddrId, setSelectedAddrId] = useState(INITIAL_ADDRESSES[0].id);
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newLine, setNewLine] = useState("");
  const [newPin, setNewPin] = useState("");
  const [newCity, setNewCity] = useState("");
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [pinError, setPinError] = useState<string | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card">("upi");
  const [placedOrderId, setPlacedOrderId] = useState<string>("#SMN-2026-8419");
  const [confirmedTotal, setConfirmedTotal] = useState<number>(0);

  const discount =
    appliedCoupon === "SAMAAN10" && subtotal > 0
      ? Math.min(500, Math.round(subtotal * 0.1))
      : 0;
  const deliveryFee = subtotal === 0 || subtotal >= 499 ? 0 : 49;
  const finalTotal = Math.max(0, subtotal - discount + deliveryFee);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (code === "SAMAAN10") {
      setAppliedCoupon("SAMAAN10");
      setCouponError(null);
    } else {
      setAppliedCoupon(null);
      setCouponError(t.couponInvalid);
    }
  };

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = newPhone.replace(/\D/g, "");
    const cleanPin = newPin.trim();
    const pErr = cleanPhone.length !== 10 ? t.errPhone : null;
    const pinErr = !/^\d{6}$/.test(cleanPin) ? t.errPin : null;
    setPhoneError(pErr);
    setPinError(pinErr);
    if (pErr || pinErr || !newName.trim() || !newLine.trim()) return;

    const added: SavedAddress = {
      id: `addr-${Date.now()}`,
      name: newName.trim(),
      tag: "NEW",
      line: `${newLine.trim()}, ${newCity.trim() || "India"} — ${cleanPin}`,
      phone: `+91 ${cleanPhone.slice(0, 5)} ${cleanPhone.slice(5)}`,
    };
    setAddresses((prev) => [added, ...prev]);
    setSelectedAddrId(added.id);
    setNewName("");
    setNewPhone("");
    setNewLine("");
    setNewPin("");
    setNewCity("");
  };

  const handlePlaceOrder = () => {
    setConfirmedTotal(finalTotal);
    setPlacedOrderId(`#SMN-2026-${Math.floor(1000 + Math.random() * 9000)}`);
    clearCart();
    setStep("confirm");
  };

  const selectedAddress =
    addresses.find((a) => a.id === selectedAddrId) ?? addresses[0];

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-surface">
      <StorefrontHeader />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 md:px-6 py-8 flex flex-col gap-8">
        <Tabs value={step} onValueChange={(v) => setStep(v as CheckoutStep)}>
          {/* Header & Step Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant pb-4">
            <div>
              <h1 className="type-headline-lg text-on-surface">{t.pageTitle}</h1>
              <p className="type-body-md text-on-surface-variant">
                {t.pageSubtitle}
                {initialUser ? ` · ${initialUser.name || initialUser.email}` : ""}
              </p>
            </div>

            <TabsList variant="pill">
              <TabsTrigger
                variant="pill"
                value="cart"
                className="data-[state=active]:bg-primary data-[state=active]:text-on-primary data-[state=active]:shadow-none"
              >
                {t.stepCart(totalCartCount)}
              </TabsTrigger>
              <TabsTrigger
                variant="pill"
                value="checkout"
                disabled={cartItems.length === 0 && step !== "checkout"}
                className="data-[state=active]:bg-primary data-[state=active]:text-on-primary data-[state=active]:shadow-none"
              >
                {t.stepCheckout}
              </TabsTrigger>
              <TabsTrigger
                variant="pill"
                value="confirm"
                disabled={step !== "confirm"}
                className="data-[state=active]:bg-primary data-[state=active]:text-on-primary data-[state=active]:shadow-none"
              >
                {t.stepConfirm}
              </TabsTrigger>
            </TabsList>
          </div>

          {/* STEP 1: CART */}
          <TabsContent value="cart">
            {cartItems.length === 0 ? (
              <Card className="p-8 text-center flex flex-col items-center gap-4">
                <h2 className="type-headline-md text-on-surface">{t.emptyTitle}</h2>
                <p className="type-body-md text-on-surface-variant">
                  {t.emptyDesc}
                </p>
                <Button asChild variant="primary">
                  <Link href="/products">{t.browseProducts}</Link>
                </Button>
              </Card>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Cart Items List */}
                <div className="lg:col-span-8 flex flex-col gap-4">
                  {cartItems.map(({ product, qty }) => (
                    <Card
                      key={product.id}
                      className="flex flex-col sm:flex-row gap-4 p-4 rounded-[12px]"
                    >
                      <Link
                        href={`/products/${product.id}`}
                        className="w-24 h-24 rounded-[8px] bg-surface-container-low overflow-hidden shrink-0 flex items-center justify-center"
                      >
                        {product.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={product.imageUrl}
                            alt={lang === "en" ? product.titleEn : product.titleHi}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="type-label-sm text-on-surface-variant">
                            {product.id}
                          </span>
                        )}
                      </Link>

                      <div className="flex-1 flex flex-col justify-between gap-2">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <Link
                              href={`/products/${product.id}`}
                              className="type-title-md text-on-surface hover:text-primary"
                            >
                              {lang === "en" ? product.titleEn : product.titleHi}
                            </Link>
                            <p className="type-body-sm text-on-surface-variant">
                              {lang === "en" ? product.descEn : product.descHi}
                            </p>
                            <span className="inline-flex items-center gap-1 mt-1 type-label-sm text-success">
                              <span aria-hidden="true">✓</span>
                              <span>{t.inStock}</span>
                            </span>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="type-title-lg text-on-surface tabular-nums">
                              {formatInr(product.price * qty)}
                            </p>
                            {product.mrp && (
                              <p className="type-body-sm text-on-surface-variant line-through tabular-nums">
                                {formatInr(product.mrp * qty)}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-outline-variant">
                          <div className="inline-flex items-center rounded-[8px] border border-outline-variant bg-surface">
                            <button
                              type="button"
                              onClick={() => updateQty(product.id, qty - 1)}
                              aria-label="Decrease quantity"
                              className="w-10 h-10 inline-flex items-center justify-center text-on-surface hover:bg-surface-container-low cursor-pointer"
                            >
                              −
                            </button>
                            <span className="w-10 text-center type-label-lg tabular-nums">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQty(product.id, qty + 1)}
                              aria-label="Increase quantity"
                              className="w-10 h-10 inline-flex items-center justify-center text-on-surface hover:bg-surface-container-low cursor-pointer"
                            >
                              +
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeFromCart(product.id)}
                            className="inline-flex items-center gap-1.5 min-h-[40px] px-2.5 rounded-[8px] text-error hover:bg-error-container type-label-md samaan-transition-state cursor-pointer"
                          >
                            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6l-1 14H6L5 6" />
                              <path d="M10 11v6M14 11v6" />
                            </svg>
                            <span>{t.remove}</span>
                          </button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>

                {/* Order Summary & Coupon */}
                <aside className="lg:col-span-4 p-6 rounded-[12px] border border-outline-variant bg-surface-container-low flex flex-col gap-4">
                  <h2 className="type-headline-md text-on-surface">
                    {t.summaryTitle}
                  </h2>

                  <form onSubmit={handleApplyCoupon} className="flex flex-col gap-1.5">
                    <label
                      htmlFor="coupon-input"
                      className="type-label-md text-on-surface"
                    >
                      {t.couponLabel}
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="coupon-input"
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder={t.couponPlaceholder}
                        className="flex-1 min-h-[40px] px-3.5 rounded-[8px] border border-outline-variant bg-surface type-body-md text-on-surface uppercase focus:border-primary focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="min-h-[40px] px-4 rounded-[8px] border border-primary bg-surface text-primary hover:bg-primary-container type-label-lg samaan-transition-state cursor-pointer"
                      >
                        {t.apply}
                      </button>
                    </div>
                    {couponError && (
                      <p className="type-body-sm text-error">{couponError}</p>
                    )}
                    {appliedCoupon && discount > 0 && (
                      <p className="type-body-sm text-success">
                        {t.couponApplied(discount)}
                      </p>
                    )}
                  </form>

                  <hr className="border-outline-variant" />

                  <dl className="flex flex-col gap-2 type-body-md">
                    <div className="flex justify-between">
                      <dt className="text-on-surface-variant">
                        {t.subtotal(totalCartCount)}
                      </dt>
                      <dd className="text-on-surface tabular-nums">
                        {formatInr(subtotal)}
                      </dd>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between">
                        <dt className="text-on-surface-variant">{t.discount}</dt>
                        <dd className="text-success tabular-nums">
                          -{formatInr(discount)}
                        </dd>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <dt className="text-on-surface-variant">{t.delivery}</dt>
                      <dd className="text-success type-label-md tabular-nums">
                        {deliveryFee === 0 ? t.free : formatInr(deliveryFee)}
                      </dd>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-outline-variant type-title-lg">
                      <dt className="text-on-surface">{t.total}</dt>
                      <dd className="text-on-surface tabular-nums">
                        {formatInr(finalTotal)}
                      </dd>
                    </div>
                  </dl>

                  <Button
                    variant="primary"
                    className="w-full min-h-[48px] rounded-[12px]"
                    onClick={() => setStep("checkout")}
                  >
                    <span>{t.proceedCheckout}</span>
                    <span aria-hidden="true">→</span>
                  </Button>
                </aside>
              </div>
            )}
          </TabsContent>

          {/* STEP 2: CHECKOUT */}
          <TabsContent value="checkout">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-8 flex flex-col gap-6">
                {/* 1. Delivery Address */}
                <Card className="p-6 flex flex-col gap-4">
                  <h2 className="type-headline-md text-on-surface">
                    {t.selectAddress}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {addresses.map((addr) => {
                      const active = addr.id === selectedAddrId;
                      return (
                        <label
                          key={addr.id}
                          className={`flex items-start gap-3 p-4 rounded-[12px] border cursor-pointer ${
                            active
                              ? "border-2 border-primary bg-primary-container/25"
                              : "border-outline-variant bg-surface hover:border-outline"
                          }`}
                        >
                          <input
                            type="radio"
                            name="delivery_address"
                            checked={active}
                            onChange={() => setSelectedAddrId(addr.id)}
                            className="mt-1 accent-primary"
                          />
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2">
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
                            <p className="type-body-sm text-on-surface tabular-nums">
                              {addr.phone}
                            </p>
                          </div>
                        </label>
                      );
                    })}
                  </div>

                  {/* Or Add a New Address */}
                  <div className="mt-2 pt-4 border-t border-outline-variant flex flex-col gap-4">
                    <h3 className="type-title-md text-on-surface">
                      {t.addNewAddress}
                    </h3>
                    <form
                      onSubmit={handleSaveAddress}
                      noValidate
                      className="grid grid-cols-1 md:grid-cols-2 gap-4"
                    >
                      <InputField
                        label={t.fullName}
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        placeholder="Priya Nair"
                      />
                      <InputField
                        label={t.phone}
                        prefixNode="+91"
                        type="tel"
                        value={newPhone}
                        onChange={(e) => {
                          setNewPhone(e.target.value);
                          if (phoneError) setPhoneError(null);
                        }}
                        placeholder="9876543210"
                        error={phoneError ?? undefined}
                      />
                      <div className="md:col-span-2">
                        <InputField
                          label={t.streetAddr}
                          value={newLine}
                          onChange={(e) => setNewLine(e.target.value)}
                          placeholder="22, Park Street, Koramangala"
                        />
                      </div>
                      <InputField
                        label={t.pincode}
                        inputMode="numeric"
                        value={newPin}
                        onChange={(e) => {
                          setNewPin(e.target.value);
                          if (pinError) setPinError(null);
                        }}
                        placeholder="560034"
                        error={pinError ?? undefined}
                      />
                      <InputField
                        label={t.city}
                        value={newCity}
                        onChange={(e) => setNewCity(e.target.value)}
                        placeholder="Bengaluru, Karnataka"
                      />
                      <div className="md:col-span-2 flex justify-end">
                        <button
                          type="submit"
                          className="min-h-[40px] px-5 rounded-[8px] border border-primary text-primary hover:bg-primary-container type-label-lg samaan-transition-state cursor-pointer"
                        >
                          {t.saveAddress}
                        </button>
                      </div>
                    </form>
                  </div>
                </Card>

                {/* 2. Order Review */}
                <Card className="p-6 flex flex-col gap-4">
                  <h2 className="type-headline-md text-on-surface">
                    {t.orderReview}
                  </h2>
                  <div className="divide-y divide-outline-variant">
                    {cartItems.map(({ product, qty }) => (
                      <div
                        key={product.id}
                        className="py-3 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-[8px] bg-surface-container-low overflow-hidden shrink-0 flex items-center justify-center">
                            {product.imageUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={product.imageUrl}
                                alt={lang === "en" ? product.titleEn : product.titleHi}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="type-label-sm text-on-surface-variant">
                                {product.id}
                              </span>
                            )}
                          </div>
                          <div>
                            <p className="type-title-md text-on-surface">
                              {lang === "en" ? product.titleEn : product.titleHi}
                            </p>
                            <p className="type-body-sm text-on-surface-variant tabular-nums">
                              Qty: {qty}
                            </p>
                          </div>
                        </div>
                        <span className="type-title-md text-on-surface tabular-nums">
                          {formatInr(product.price * qty)}
                        </span>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* 3. Test Payment Method */}
                <Card className="p-6 flex flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="type-headline-md text-on-surface">
                      {t.paymentTitle}
                    </h2>
                    <Badge variant="status" tone="warning">
                      {t.testBadge}
                    </Badge>
                  </div>
                  <div className="p-4 rounded-[8px] bg-surface-container-low border border-outline-variant type-body-sm text-on-surface-variant">
                    {t.testNotice}
                  </div>
                  <div className="flex flex-col gap-2.5">
                    <label
                      className={`flex items-center justify-between p-4 rounded-[12px] border cursor-pointer ${
                        paymentMethod === "upi"
                          ? "border-2 border-primary bg-primary-container/20"
                          : "border-outline-variant bg-surface"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="test_payment"
                          checked={paymentMethod === "upi"}
                          onChange={() => setPaymentMethod("upi")}
                          className="accent-primary"
                        />
                        <div>
                          <p className="type-title-md text-on-surface">
                            {t.payUpi}
                          </p>
                          <p className="type-body-sm text-on-surface-variant">
                            {t.payUpiSub}
                          </p>
                        </div>
                      </div>
                    </label>

                    <label
                      className={`flex items-center justify-between p-4 rounded-[12px] border cursor-pointer ${
                        paymentMethod === "card"
                          ? "border-2 border-primary bg-primary-container/20"
                          : "border-outline-variant bg-surface"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="test_payment"
                          checked={paymentMethod === "card"}
                          onChange={() => setPaymentMethod("card")}
                          className="accent-primary"
                        />
                        <div>
                          <p className="type-title-md text-on-surface">
                            {t.payCard}
                          </p>
                          <p className="type-body-sm text-on-surface-variant">
                            {t.payCardSub}
                          </p>
                        </div>
                      </div>
                    </label>
                  </div>
                </Card>
              </div>

              {/* Sticky Checkout Summary */}
              <aside className="lg:col-span-4 p-6 rounded-[12px] border border-outline-variant bg-surface-container-low flex flex-col gap-4">
                <h2 className="type-headline-md text-on-surface">
                  {t.summaryTitle}
                </h2>
                <dl className="flex flex-col gap-2 type-body-md">
                  <div className="flex justify-between">
                    <dt className="text-on-surface-variant">
                      {t.subtotal(totalCartCount)}
                    </dt>
                    <dd className="tabular-nums">{formatInr(subtotal)}</dd>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between">
                      <dt className="text-on-surface-variant">{t.discount}</dt>
                      <dd className="text-success tabular-nums">
                        -{formatInr(discount)}
                      </dd>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <dt className="text-on-surface-variant">{t.delivery}</dt>
                    <dd className="text-success type-label-md tabular-nums">
                      {deliveryFee === 0 ? t.free : formatInr(deliveryFee)}
                    </dd>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-outline-variant type-title-lg">
                    <dt>{t.totalPayable}</dt>
                    <dd className="tabular-nums">{formatInr(finalTotal)}</dd>
                  </div>
                </dl>
                <Button
                  variant="primary"
                  className="w-full min-h-[48px] rounded-[12px]"
                  onClick={handlePlaceOrder}
                >
                  {t.placeOrder(finalTotal)}
                </Button>
              </aside>
            </div>
          </TabsContent>

          {/* STEP 3: CONFIRMATION */}
          <TabsContent value="confirm">
            <Card className="max-w-2xl mx-auto w-full p-8 rounded-[12px] flex flex-col items-center text-center gap-4">
              <div className="w-16 h-16 rounded-full bg-success text-on-success flex items-center justify-center type-headline-md">
                ✓
              </div>
              <Badge variant="status" tone="primary">
                {t.confirmBadge}
              </Badge>
              <h2 className="type-headline-lg text-on-surface">{t.confirmTitle}</h2>
              <p className="type-body-md text-on-surface-variant">
                Order {placedOrderId} • {t.confirmDesc}
              </p>

              <div className="w-full p-4 rounded-[8px] bg-surface-container-low border border-outline-variant text-left flex flex-col gap-2">
                {selectedAddress && (
                  <div className="flex justify-between gap-4 type-body-md">
                    <span className="text-on-surface-variant">{t.deliverTo}</span>
                    <span className="type-title-md text-on-surface text-right">
                      {selectedAddress.line}
                    </span>
                  </div>
                )}
                <div className="flex justify-between gap-4 type-body-md">
                  <span className="text-on-surface-variant">{t.paidVia}</span>
                  <span className="type-title-md text-on-surface tabular-nums">
                    {formatInr(confirmedTotal)} via{" "}
                    {paymentMethod === "upi" ? "Test UPI" : "Test Card"}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                <Button asChild variant="primary">
                  <Link href="/account">{t.trackAccount}</Link>
                </Button>
                <Button asChild variant="secondary">
                  <Link href="/">{t.continueShopping}</Link>
                </Button>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="border-t border-outline-variant bg-surface-container-low">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-6 flex flex-wrap items-center justify-between gap-4">
          <p className="type-body-sm text-on-surface-variant">{t.footerCopy}</p>
          <p className="type-label-md text-on-surface-variant">
            UPI • RuPay • Cards • NetBanking
          </p>
        </div>
      </footer>
    </div>
  );
}
