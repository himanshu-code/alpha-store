"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ASSISTANT_COPY, ASSISTANT_RECOMMENDED_PRODUCTS } from "@/lib/i18n/assistant-copy";
import { type StoreProductItem } from "@/lib/i18n/home-copy";
import { BackendApiError, fetchBackendWithAuth } from "@/lib/api/backend-client";
import { authClient } from "@/lib/auth/client";
import { formatInr } from "@/lib/format";
import {
  selectCartCount,
  selectCartSubtotal,
  useCartStore,
} from "@/lib/store/cart-store";
import { useUiStore } from "@/lib/store/ui-store";
import { useAddToCartWithToast } from "./StoreProviders";

type AssistantView = "chat" | "welcome" | "states";

interface FollowUpMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  products?: StoreProductItem[];
}

interface BackendChatResponse {
  conversation_id: string;
  reply: string;
  suggestions: string[];
  products: Array<{
    id: string;
    sku: string;
    slug: string;
    title_en: string;
    title_hi: string;
    price: number;
    image_url?: string | null;
    quantity_available?: number;
    in_stock: boolean;
  }>;
  order: {
    order_id: string;
    status: string;
    expected_delivery: string;
  } | null;
}

function SparkleIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
    </svg>
  );
}

function ProductThumb({ product }: { product: StoreProductItem }) {
  if (product.imageUrl) {
    return (
      <img
        src={product.imageUrl}
        alt={product.titleEn}
        className="w-16 h-16 rounded-[12px] object-cover bg-surface-container-low shrink-0 border border-outline-variant"
      />
    );
  }
  return (
    <div
      className="w-16 h-16 rounded-[12px] bg-surface-container border border-outline-variant flex items-center justify-center text-primary shrink-0"
      aria-hidden="true"
    >
      <svg
        className="h-7 w-7"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 16v-3a2 2 0 0 1 1.4-1.9L9 10l2-4h2l1.5 3.5 3.8 1.5A2 2 0 0 1 20 13v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z" />
        <path d="M4 16h16" />
      </svg>
    </div>
  );
}

export function ShoppingAssistant() {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<AssistantView>("chat");
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});
  const [confirmState, setConfirmState] = useState<"pending" | "confirmed" | "cancelled">("pending");
  const [streamingStopped, setStreamingStopped] = useState(false);
  const [draft, setDraft] = useState("");
  const [followUps, setFollowUps] = useState<FollowUpMessage[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const { data: session } = authClient.useSession();
  const isAuthenticated = Boolean(session?.user);

  const lang = useUiStore((s) => s.lang);
  const setLang = useUiStore((s) => s.setLang);
  const cartItems = useCartStore((s) => s.items);
  const cartCount = useCartStore(selectCartCount);
  const cartSubtotal = useCartStore(selectCartSubtotal);
  const addToCartWithToast = useAddToCartWithToast();

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const scrollBodyRef = useRef<HTMLDivElement>(null);
  const fabRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const msgCounterRef = useRef(0);

  const t = ASSISTANT_COPY[lang];

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        fabRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  useEffect(() => {
    if (open) {
      closeBtnRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (followUps.length > 0 && scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = scrollBodyRef.current.scrollHeight;
    }
  }, [followUps]);

  const handleAddProduct = (product: StoreProductItem) => {
    addToCartWithToast(product, 1);
    setAddedIds((prev) => ({ ...prev, [product.id]: true }));
  };

  const handleConfirmAdd = () => {
    const vega = ASSISTANT_RECOMMENDED_PRODUCTS[0];
    handleAddProduct(vega);
    setConfirmState("confirmed");
  };

  const handleNewChat = () => {
    setFollowUps([]);
    setConversationId(null);
    setConfirmState("pending");
    setStreamingStopped(false);
    setView(isAuthenticated ? "welcome" : "states");
  };

  const submitMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    if (!isAuthenticated) {
      setView("states");
      return;
    }

    const nextId = (msgCounterRef.current += 1);
    const userMsg: FollowUpMessage = {
      id: `u-${nextId}`,
      role: "user",
      text: trimmed,
    };

    setView("chat");
    setFollowUps((prev) => [...prev, userMsg]);
    setDraft("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    setSending(true);
    try {
      const data = await fetchBackendWithAuth<BackendChatResponse>("/api/v1/chat", {
        method: "POST",
        body: JSON.stringify({
          message: trimmed,
          lang,
          conversation_id: conversationId,
        }),
      });

      setConversationId(data.conversation_id);
      const products: StoreProductItem[] = data.products.map((p) => ({
        id: p.id,
        categoryKey: "fashion",
        titleEn: p.title_en,
        titleHi: p.title_hi,
        descEn: "",
        descHi: "",
        price: p.price,
        stock: p.quantity_available ?? (p.in_stock ? 10 : 0),
        imageUrl: p.image_url ?? undefined,
      }));
      const replyText = data.order
        ? `${data.reply} (${data.order.order_id} • ${data.order.status})`
        : data.reply;

      setFollowUps((prev) => [
        ...prev,
        {
          id: `a-${nextId}`,
          role: "assistant",
          text: replyText,
          products: products.length > 0 ? products : undefined,
        },
      ]);
    } catch (err) {
      if (err instanceof BackendApiError && err.status === 401) {
        setView("states");
        return;
      }
      setFollowUps((prev) => [
        ...prev,
        {
          id: `a-${nextId}`,
          role: "assistant",
          text: t.errDesc,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitMessage(draft);
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setDraft(e.target.value);
    const el = e.target;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  };

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submitMessage(draft);
    }
  };

  const cartSummaryItems = cartItems
    .slice(0, 3)
    .map((entry) => (lang === "en" ? entry.product.titleEn : entry.product.titleHi))
    .join(", ");

  const projectedTotal = cartSubtotal + ASSISTANT_RECOMMENDED_PRODUCTS[0].price;

  return (
    <>
      {/* Floating Bottom-Right Launcher Button */}
      <button
        ref={fabRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t.fabAriaLabel}
        aria-expanded={open}
        aria-controls="samaan-assistant-panel"
        className="fixed bottom-6 right-6 z-30 inline-flex items-center gap-2 min-h-12 px-6 rounded-full bg-primary text-on-primary shadow-lg hover:bg-on-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary samaan-transition-state cursor-pointer"
      >
        <SparkleIcon className="h-[22px] w-[22px]" />
        <span className="type-label-lg">{t.fabLabel}</span>
      </button>

      {/* Side Panel (400px wide on desktop, full width on mobile) */}
      <aside
        id="samaan-assistant-panel"
        role="dialog"
        aria-label={t.panelAriaLabel}
        hidden={!open}
        className="fixed top-0 right-0 bottom-0 z-40 w-full sm:w-[400px] bg-surface border-l border-outline-variant shadow-xl flex flex-col"
      >
        {/* Panel Header */}
        <header className="px-4 py-2 border-b border-outline-variant bg-surface flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-9 h-9 rounded-[12px] bg-primary text-on-primary flex items-center justify-center shrink-0">
              <SparkleIcon className="h-5 w-5" />
            </div>
            <div className="flex flex-col min-w-0">
              <h2 className="type-title-md text-on-surface leading-tight truncate">
                {t.panelTitle}
              </h2>
              <span className="type-body-sm text-on-surface-variant truncate">
                {t.panelSub}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {/* Language Switcher */}
            <div
              className="inline-flex items-center p-1 rounded-[8px] border border-outline-variant bg-surface-container-low"
              role="group"
              aria-label="Language switcher"
            >
              <button
                type="button"
                onClick={() => setLang("en")}
                aria-pressed={lang === "en"}
                className={`min-h-7 px-2 rounded-[4px] type-label-sm samaan-transition-state cursor-pointer ${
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
                aria-pressed={lang === "hi"}
                className={`min-h-7 px-2 rounded-[4px] type-label-sm samaan-transition-state cursor-pointer ${
                  lang === "hi"
                    ? "bg-primary text-on-primary"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                हिं
              </button>
            </div>

            {/* New Chat */}
            <button
              type="button"
              onClick={handleNewChat}
              aria-label={t.newChatLabel}
              title={t.newChatLabel}
              className="w-9 h-9 rounded-full border border-outline-variant bg-surface text-on-surface hover:bg-surface-container-low inline-flex items-center justify-center focus-visible:outline-2 focus-visible:outline-primary samaan-transition-state cursor-pointer"
            >
              <svg
                className="h-[18px] w-[18px]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                <path d="M12 7v6" />
                <path d="M9 10h6" />
              </svg>
            </button>

            {/* Close */}
            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => {
                setOpen(false);
                fabRef.current?.focus();
              }}
              aria-label={t.closeLabel}
              title={t.closeLabel}
              className="w-9 h-9 rounded-full border border-outline-variant bg-surface text-on-surface hover:bg-surface-container-low inline-flex items-center justify-center focus-visible:outline-2 focus-visible:outline-primary samaan-transition-state cursor-pointer"
            >
              <svg
                className="h-[18px] w-[18px]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          </div>
        </header>

        {/* State / View Switcher Bar */}
        <div
          className="px-4 py-1 border-b border-outline-variant bg-surface-container-low grid grid-cols-3 gap-1 shrink-0"
          role="tablist"
          aria-label={t.tabListAria}
        >
          {(
            [
              { id: "chat", label: t.tabChat },
              { id: "welcome", label: t.tabWelcome },
              { id: "states", label: t.tabStates },
            ] as const
          ).map((tab) => {
            const active = view === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setView(tab.id)}
                className={`min-h-8 px-1 rounded-[4px] type-label-sm focus-visible:outline-2 focus-visible:outline-primary samaan-transition-state cursor-pointer truncate ${
                  active
                    ? "bg-primary text-on-primary"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Body */}
        <div
          ref={scrollBodyRef}
          className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 bg-background"
        >
          {/* VIEW 1: ACTIVE CONVERSATION */}
          <div hidden={view !== "chat"} className="flex flex-col gap-4">
            {/* User Message 1 */}
            <div className="self-end max-w-[85%] px-4 py-2 rounded-[24px] rounded-br-[4px] bg-primary text-on-primary type-body-md">
              {t.uMsg1}
            </div>

            {/* Tool Activity Line */}
            <div className="flex items-center gap-1.5 text-on-surface-variant type-label-sm">
              <svg
                className="h-4 w-4 text-primary animate-spin shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                aria-hidden="true"
              >
                <path d="M21 12a9 9 0 1 1-6.219-8.56" />
              </svg>
              <span>{t.toolSearch}</span>
            </div>

            {/* Assistant Message + Product Cards */}
            <div className="flex flex-col gap-2">
              <p className="type-body-md text-on-surface">{t.aMsg1}</p>
              <div className="grid grid-cols-1 gap-2">
                {ASSISTANT_RECOMMENDED_PRODUCTS.map((product) => {
                  const isAdded = Boolean(addedIds[product.id]);
                  const title = lang === "en" ? product.titleEn : product.titleHi;
                  return (
                    <article
                      key={product.id}
                      className="flex gap-2 p-2 rounded-[16px] border border-outline-variant bg-surface-container-lowest items-center"
                    >
                      <ProductThumb product={product} />
                      <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                        <h3 className="type-title-md text-on-surface truncate">
                          {title}
                        </h3>
                        <div className="flex items-center gap-2">
                          <span className="type-title-md text-on-surface tabular-nums">
                            {formatInr(product.price)}
                          </span>
                          <span className="type-label-sm text-success">
                            {t.inStock}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAddProduct(product)}
                        className={`min-h-10 px-3 rounded-[12px] type-label-sm shrink-0 focus-visible:outline-2 focus-visible:outline-primary samaan-transition-state cursor-pointer ${
                          isAdded
                            ? "bg-success text-on-success"
                            : "bg-primary text-on-primary hover:bg-on-primary-container"
                        }`}
                      >
                        {isAdded ? t.addedBtn : t.addBtn}
                      </button>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* User Message 2 */}
            <div className="self-end max-w-[85%] px-4 py-2 rounded-[24px] rounded-br-[4px] bg-primary text-on-primary type-body-md">
              {t.uMsg2}
            </div>

            {/* Comparison Table */}
            <div className="rounded-[16px] border border-outline-variant bg-surface-container-lowest overflow-hidden">
              <table className="w-full text-left border-collapse type-body-sm">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th className="p-2 type-label-sm text-on-surface-variant">
                      {t.colFeature}
                    </th>
                    <th className="p-2 type-title-md text-on-surface">
                      {t.colVega}
                    </th>
                    <th className="p-2 type-title-md text-on-surface">
                      {t.colKiran}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  <tr>
                    <td className="p-2 text-on-surface-variant">{t.rowPrice}</td>
                    <td className="p-2 tabular-nums font-semibold">₹2,499</td>
                    <td className="p-2 tabular-nums font-semibold">₹2,899</td>
                  </tr>
                  <tr>
                    <td className="p-2 text-on-surface-variant">{t.rowWeight}</td>
                    <td className="p-2 tabular-nums">245 g</td>
                    <td className="p-2 tabular-nums">210 g</td>
                  </tr>
                  <tr>
                    <td className="p-2 text-on-surface-variant">{t.rowCushion}</td>
                    <td className="p-2">EVA Foam</td>
                    <td className="p-2">Dual-Density</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* User Message 3 */}
            <div className="self-end max-w-[85%] px-4 py-2 rounded-[24px] rounded-br-[4px] bg-primary text-on-primary type-body-md">
              {t.uMsg3}
            </div>

            {/* Live Cart Summary Card */}
            <div className="p-4 rounded-[16px] border border-outline-variant bg-surface-container-low flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="type-title-md text-on-surface">
                  {t.cartCardTitle(cartCount)}
                </span>
                <span className="type-title-md text-primary tabular-nums">
                  {formatInr(cartSubtotal)}
                </span>
              </div>
              <p className="type-body-sm text-on-surface-variant">
                {cartCount > 0 ? cartSummaryItems : t.cartCardEmpty}
              </p>
              {cartCount > 0 && (
                <Link
                  href="/cart"
                  onClick={() => setOpen(false)}
                  className="self-start type-label-sm text-primary hover:underline"
                >
                  {t.viewCartBtn} →
                </Link>
              )}
            </div>

            {/* Confirmation Card */}
            <div className="p-4 rounded-[16px] border-2 border-primary bg-primary-container/25 flex flex-col gap-2">
              <div className="flex items-start gap-2">
                <svg
                  className="h-5 w-5 text-primary shrink-0 mt-0.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                  <path d="M12 17h.01" />
                </svg>
                <div>
                  <p className="type-title-md text-on-surface">{t.confirmTitle}</p>
                  <p className="type-body-sm text-on-surface-variant">
                    {t.confirmSub(formatInr(projectedTotal))}
                  </p>
                </div>
              </div>

              {confirmState === "pending" ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleConfirmAdd}
                    className="flex-1 min-h-10 rounded-[12px] bg-primary text-on-primary type-label-md hover:bg-on-primary-container focus-visible:outline-2 focus-visible:outline-primary samaan-transition-state cursor-pointer"
                  >
                    {t.confirmBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmState("cancelled")}
                    className="flex-1 min-h-10 rounded-[12px] border border-outline-variant bg-surface text-on-surface type-label-md hover:bg-surface-container-low focus-visible:outline-2 focus-visible:outline-primary samaan-transition-state cursor-pointer"
                  >
                    {t.cancelBtn}
                  </button>
                </div>
              ) : (
                <p
                  className={`type-label-sm ${
                    confirmState === "confirmed"
                      ? "text-success"
                      : "text-on-surface-variant"
                  }`}
                >
                  {confirmState === "confirmed"
                    ? t.confirmedNotice
                    : t.cancelledNotice}
                </p>
              )}
            </div>

            {/* User Message 4 */}
            <div className="self-end max-w-[85%] px-4 py-2 rounded-[24px] rounded-br-[4px] bg-primary text-on-primary type-body-md">
              {t.uMsg4}
            </div>

            {/* Order Status Card */}
            <div className="p-4 rounded-[16px] border border-outline-variant bg-surface-container-lowest flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <span className="type-title-md tabular-nums">#SMN-2026-8419</span>
                <span className="px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container type-label-sm">
                  {t.orderStatusBadge}
                </span>
              </div>
              <p className="type-body-sm text-on-surface-variant">
                {t.orderStatusDetail}
              </p>
            </div>

            {/* Streaming Reply + Stop Button */}
            <div className="p-4 rounded-[16px] bg-surface-container-low border border-outline-variant flex flex-col gap-2">
              <p className="type-body-md text-on-surface">{t.streamingText}</p>
              <button
                type="button"
                onClick={() => setStreamingStopped(true)}
                disabled={streamingStopped}
                className="self-start min-h-9 px-4 rounded-full border border-outline-variant bg-surface text-on-surface type-label-md inline-flex items-center gap-1.5 hover:bg-surface-container focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-70 samaan-transition-state cursor-pointer"
              >
                <svg
                  className="h-4 w-4 text-error"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="10" />
                  <rect width="6" height="6" x="9" y="9" rx="1" />
                </svg>
                <span>{streamingStopped ? t.stoppedBtn : t.stopBtn}</span>
              </button>
            </div>

            {/* Dynamic Follow-Up Messages */}
            {followUps.map((msg) =>
              msg.role === "user" ? (
                <div
                  key={msg.id}
                  className="self-end max-w-[85%] px-4 py-2 rounded-[24px] rounded-br-[4px] bg-primary text-on-primary type-body-md"
                >
                  {msg.text}
                </div>
              ) : (
                <div key={msg.id} className="flex flex-col gap-2">
                  <div className="self-start max-w-[92%] px-4 py-2 rounded-[16px] bg-surface-container-low border border-outline-variant text-on-surface type-body-md">
                    {msg.text}
                  </div>
                  {msg.products && (
                    <div className="grid grid-cols-1 gap-2">
                      {msg.products.map((product) => {
                        const isAdded = Boolean(addedIds[product.id]);
                        const title =
                          lang === "en" ? product.titleEn : product.titleHi;
                        return (
                          <article
                            key={product.id}
                            className="flex gap-2 p-2 rounded-[16px] border border-outline-variant bg-surface-container-lowest items-center"
                          >
                            <ProductThumb product={product} />
                            <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                              <h3 className="type-title-md text-on-surface truncate">
                                {title}
                              </h3>
                              <span className="type-title-md text-on-surface tabular-nums">
                                {formatInr(product.price)}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleAddProduct(product)}
                              className={`min-h-10 px-3 rounded-[12px] type-label-sm shrink-0 samaan-transition-state cursor-pointer ${
                                isAdded
                                  ? "bg-success text-on-success"
                                  : "bg-primary text-on-primary hover:bg-on-primary-container"
                              }`}
                            >
                              {isAdded ? t.addedBtn : t.addBtn}
                            </button>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              ),
            )}
          </div>

          {/* VIEW 2: WELCOME STATE */}
          <div
            hidden={view !== "welcome"}
            className="flex-1 flex flex-col justify-center items-center text-center gap-6 py-8"
          >
            <div className="w-14 h-14 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center">
              <SparkleIcon className="h-7 w-7" />
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="type-headline-md text-on-surface">
                {t.welcomeTitle}
              </h3>
              <p className="type-body-md text-on-surface-variant">
                {t.welcomeSub}
              </p>
            </div>
            <div className="w-full flex flex-col gap-2">
              {t.suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => submitMessage(suggestion)}
                  className="w-full min-h-10 px-4 py-2 rounded-[16px] border border-outline-variant bg-surface text-left type-label-md text-on-surface hover:border-primary focus-visible:outline-2 focus-visible:outline-primary samaan-transition-state cursor-pointer"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>

          {/* VIEW 3: GUEST LOGIN PROMPT, ERROR WITH RETRY, NO RESULTS */}
          <div hidden={view !== "states"} className="flex flex-col gap-4">
            {/* Guest Login Prompt */}
            <div className="p-4 rounded-[16px] border border-outline-variant bg-surface-container-low flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <svg
                  className="h-5 w-5 text-primary shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <h3 className="type-title-md text-on-surface">{t.guestTitle}</h3>
              </div>
              <p className="type-body-sm text-on-surface-variant">
                {t.guestDesc}
              </p>
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="self-start min-h-10 px-4 rounded-[12px] bg-primary text-on-primary type-label-md inline-flex items-center justify-center hover:bg-on-primary-container focus-visible:outline-2 focus-visible:outline-primary samaan-transition-state"
              >
                {t.guestBtn}
              </Link>
            </div>

            {/* Error with Retry */}
            <div
              role="alert"
              className="p-4 rounded-[16px] border border-error bg-error-container text-on-error-container flex flex-col gap-2"
            >
              <div className="flex items-center gap-2">
                <svg
                  className="h-5 w-5 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="m2 2 20 20" />
                  <path d="M5.782 5.782A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.307-.193" />
                  <path d="M21.532 16.5A4.5 4.5 0 0 0 17.5 10h-1.79A7.008 7.008 0 0 0 10 5.07" />
                </svg>
                <h3 className="type-title-md">{t.errTitle}</h3>
              </div>
              <p className="type-body-sm">{t.errDesc}</p>
              <button
                type="button"
                onClick={() => setView("chat")}
                className="self-start min-h-10 px-4 rounded-[12px] bg-error text-on-error type-label-md inline-flex items-center gap-1.5 cursor-pointer"
              >
                <svg
                  className="h-[18px] w-[18px]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
                  <path d="M21 3v5h-5" />
                  <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
                  <path d="M8 16H3v5" />
                </svg>
                <span>{t.retryBtn}</span>
              </button>
            </div>

            {/* No Results State */}
            <div className="p-4 rounded-[16px] border border-outline-variant bg-surface-container-lowest flex flex-col items-center text-center gap-2">
              <svg
                className="h-7 w-7 text-on-surface-variant"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                aria-hidden="true"
              >
                <path d="m13.5 8.5-5 5" />
                <path d="m8.5 8.5 5 5" />
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <h3 className="type-title-md text-on-surface">{t.noResTitle}</h3>
              <p className="type-body-sm text-on-surface-variant">
                {t.noResDesc}
              </p>
            </div>
          </div>
        </div>

        {/* Growing Textarea Composer */}
        <footer className="p-4 border-t border-outline-variant bg-surface shrink-0">
          <form
            onSubmit={handleFormSubmit}
            className="flex items-end gap-2 p-1 rounded-[24px] border border-outline-variant bg-surface-container-low focus-within:border-primary samaan-transition-state"
          >
            <label htmlFor="samaan-chat-input" className="sr-only">
              {t.inputLabel}
            </label>
            <textarea
              ref={textareaRef}
              id="samaan-chat-input"
              rows={1}
              value={draft}
              onChange={handleTextareaChange}
              onKeyDown={handleTextareaKeyDown}
              placeholder={t.inputPlaceholder}
              className="flex-1 bg-transparent border-0 px-2 py-2 type-body-md text-on-surface placeholder:text-on-surface-variant resize-none focus:outline-none max-h-[120px]"
            />
            <button
              type="submit"
              disabled={sending}
              aria-label={t.sendLabel}
              className="w-10 h-10 rounded-[12px] bg-primary text-on-primary hover:bg-on-primary-container inline-flex items-center justify-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60 samaan-transition-state cursor-pointer"
            >
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m22 2-7 20-4-9-9-4Z" />
                <path d="M22 2 11 13" />
              </svg>
            </button>
          </form>
        </footer>
      </aside>
    </>
  );
}
