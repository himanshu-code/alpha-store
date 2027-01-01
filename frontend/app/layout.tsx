import type { Metadata } from "next";
import {
  Instrument_Sans,
  Noto_Sans_Devanagari,
  Red_Hat_Display,
  Red_Hat_Mono,
} from "next/font/google";
import { StoreProviders } from "@/components/samaan/StoreProviders";
import "./globals.css";

const redHatDisplay = Red_Hat_Display({
  variable: "--font-red-hat-display",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
  weight: ["400", "600"],
});

const redHatMono = Red_Hat_Mono({
  variable: "--font-red-hat-mono",
  subsets: ["latin"],
  weight: ["500"],
});

const notoSansDevanagari = Noto_Sans_Devanagari({
  variable: "--font-noto-devanagari",
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Samaan Design System | सामान डिज़ाइन सिस्टम",
  description:
    "Clean, modern bilingual (English & Hindi) general merchandise e-commerce design system built on a crisp white canvas, dark ink typography, a single indigo accent, and an 8px spacing grid.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="light"
      className={`${redHatDisplay.variable} ${instrumentSans.variable} ${redHatMono.variable} ${notoSansDevanagari.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-on-background font-sans">
        <StoreProviders>{children}</StoreProviders>
      </body>
    </html>
  );
}
