import type { ReactNode } from "react";
import { LogoMark } from "@/components/ui/icons";

/** Шапка кабинета. Кто плательщик, видно в шапке самой заявки. */
export function AppHeader() {
  return (
    <header className="border-b border-line bg-sheet">
      <div className="mx-auto flex max-w-[76rem] items-center px-4 py-3 sm:px-6">
        <p className="flex items-center gap-2.5 font-semibold whitespace-nowrap">
          <LogoMark />
          Кабинет покупателя
        </p>
      </div>
    </header>
  );
}

export function AppMain({ children, busy = false }: { children: ReactNode; busy?: boolean }) {
  return (
    <main id="main" aria-busy={busy || undefined} className="mx-auto w-full max-w-[76rem] flex-1 px-4 py-6 sm:px-6 sm:py-8">
      {children}
    </main>
  );
}

/** Предупреждение о вымышленных данных — только когда на странице и правда демо, а не настоящая заявка. */
export function AppFooter({ demo }: { demo: boolean }) {
  if (!demo) return null;

  return (
    <footer className="border-t border-line">
      <p className="mx-auto max-w-[76rem] px-4 py-5 text-sm leading-relaxed text-muted sm:px-6">
        Демо на вымышленных данных. Реквизиты, артикулы и счета учебные, для реальных платежей не подходят.
      </p>
    </footer>
  );
}
