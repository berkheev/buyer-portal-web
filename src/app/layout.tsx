import "@fontsource-variable/ibm-plex-sans";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import { ScenarioSwitcher } from "@/components/demo/ScenarioSwitcher";
import { DEMO_SWITCHER } from "@/lib/config";

export const metadata: Metadata = {
  title: "Кабинет покупателя",
  description: "Статус заявки, подобранные товары, итог и счёт на оплату.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#172033",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className="antialiased">
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only z-50 rounded-md bg-sheet px-4 py-2 font-medium focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          К заявке
        </a>
        {DEMO_SWITCHER && <ScenarioSwitcher />}
        {children}
      </body>
    </html>
  );
}
