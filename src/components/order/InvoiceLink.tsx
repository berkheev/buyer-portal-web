import { withBasePath } from "@/lib/config";
import type { Invoice } from "@/lib/order-schema";
import { DownloadIcon } from "@/components/ui/icons";

const VARIANTS = {
  primary:
    "bg-pipe text-white hover:bg-pipe-deep shadow-[0_1px_0_var(--color-pipe-deep)] active:translate-y-px",
  secondary: "border border-line-strong bg-sheet text-ink hover:border-ink",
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
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 py-2.5 text-[0.9375rem] font-medium no-underline transition-colors ${VARIANTS[variant]} ${className}`}
    >
      <DownloadIcon />
      Скачать счёт, PDF
    </a>
  );
}
