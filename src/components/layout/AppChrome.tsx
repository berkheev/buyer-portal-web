import type { ReactNode } from "react";
import { LogoMark } from "@/components/ui/icons";

/** Ширина колонки страницы: на ней помещаются три колонки заявки. */
export const PAGE_WIDTH = "max-w-[86rem]";

/** Шапка кабинета. Кто плательщик, видно в карточке плательщика у самой заявки. */
export function AppHeader() {
  return (
    <header className={`mx-auto flex h-16 w-full ${PAGE_WIDTH} items-center px-4 sm:px-8`}>
      <p className="flex items-center gap-3 text-base font-extrabold whitespace-nowrap">
        <LogoMark />
        Кабинет покупателя
      </p>
    </header>
  );
}

export function AppMain({ children, busy = false }: { children: ReactNode; busy?: boolean }) {
  return (
    <main
      id="main"
      aria-busy={busy || undefined}
      className={`mx-auto w-full ${PAGE_WIDTH} flex-1 px-4 pb-12 pt-5 sm:px-8 sm:pt-7`}
    >
      {children}
    </main>
  );
}

/** Предупреждение о вымышленных данных — только когда на странице и правда демо, а не настоящая заявка. */
export function AppFooter({ demo }: { demo: boolean }) {
  if (!demo) return null;

  return (
    <footer className="border-t border-line">
      <p className={`mx-auto ${PAGE_WIDTH} px-4 py-5 text-sm leading-relaxed text-muted sm:px-8`}>
        Демо на вымышленных данных. Реквизиты, артикулы и счета учебные, для реальных платежей не подходят.
      </p>
    </footer>
  );
}
