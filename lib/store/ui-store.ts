import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { StoreLang } from "@/lib/i18n/home-copy";

interface UiState {
  lang: StoreLang;
  toastOpen: boolean;
  toastMessage: string;
  setLang: (lang: StoreLang) => void;
  showToast: (message: string) => void;
  setToastOpen: (open: boolean) => void;
}

export const useUiStore = create<UiState>()(
  devtools(
    (set) => ({
      lang: "en",
      toastOpen: false,
      toastMessage: "",
      setLang: (lang) => set({ lang }, false, "ui/setLang"),
      showToast: (toastMessage) =>
        set({ toastMessage, toastOpen: true }, false, "ui/showToast"),
      setToastOpen: (toastOpen) => set({ toastOpen }, false, "ui/setToastOpen"),
    }),
    {
      name: "samaan/ui",
      enabled: process.env.NODE_ENV === "development",
    },
  ),
);
