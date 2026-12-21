import "@fontsource-variable/manrope";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import { ScenarioSwitcher } from "@/components/demo/ScenarioSwitcher";
import { AppHeader } from "@/components/layout/AppChrome";
import { DEMO_SWITCHER } from "@/lib/config";

export const metadata: Metadata = {
  title: "Кабинет покупателя",
  description: "Статус заявки, подобранные товары, итог и счёт на оплату.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className="antialiased">
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only z-50 rounded-md bg-sheet px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          К заявке
        </a>
        {/* Шапка и полоса демо-режима — один белый блок: переключатель живёт тут, чтобы не перерисовываться при переходах. */}
        <div className="border-b border-line bg-sheet">
          <AppHeader />
          {DEMO_SWITCHER && <ScenarioSwitcher />}
        </div>
        {children}
      </body>
    </html>
  );
}
