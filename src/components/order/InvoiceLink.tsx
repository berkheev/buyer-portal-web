import { withBasePath } from "@/lib/config";
import type { Invoice } from "@/lib/order-schema";
import { DownloadIcon } from "@/components/ui/icons";

const VARIANTS = {
  /** Главная кнопка страницы: она одна и значит «ваш ход». */
  primary:
    "min-h-12 w-full justify-center rounded-xl bg-accent px-5 text-white hover:bg-accent-deep active:translate-y-px",
  /** Тихая ссылка в сводке: счёт под рукой, но не спорит с главной кнопкой. */
  link: "min-h-11 text-accent-deep underline-offset-4 hover:underline",
} as const;

/**
 * Ссылка на PDF-счёт. Это настоящая ссылка на файл, а не кнопка с обработчиком:
 * работает без JavaScript, открывается в новой вкладке по Ctrl+клику и скачивается атрибутом download.
 */
export function InvoiceLink({
  invoice,
  variant = "primary",
  className = "",
}: {
  invoice: Invoice;
  variant?: keyof typeof VARIANTS;
  className?: string;
}) {
  if (invoice.downloadUrl === null) return null;

  return (
    <a
      href={withBasePath(invoice.downloadUrl)}
      download={invoice.filename}
      type="application/pdf"
      className={`inline-flex items-center gap-2 text-[0.9375rem] font-bold transition-colors ${VARIANTS[variant]} ${className}`}
    >
      <DownloadIcon className="shrink-0" />
      Скачать счёт, PDF
    </a>
  );
}
