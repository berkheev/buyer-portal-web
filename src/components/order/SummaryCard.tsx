import { describeTotal } from "@/lib/describe-order";
import { countPositions, formatRub, NBSP } from "@/lib/format";
import type { Order } from "@/lib/order-schema";
import { PAYMENT_LABEL } from "@/lib/stages";
import { InvoiceLink } from "./InvoiceLink";

const PAYMENT_TONE = {
  not_invoiced: "bg-track text-muted",
  unpaid: "bg-pipe-soft text-pipe-deep",
  paid: "bg-ok-soft text-ok",
} as const;

export function PaymentBadge({ status }: { status: Order["paymentStatus"] }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-sm font-medium ${PAYMENT_TONE[status]}`}
    >
      <span aria-hidden className="text-[0.8em]">
        ₽
      </span>
      {PAYMENT_LABEL[status]}
    </span>
  );
}

/** Итог и счёт — то, что покупатель ищет вторым после статуса. */
export function SummaryCard({ order }: { order: Order }) {
  const note = describeTotal(order);
  const { invoice } = order;
  const priced = order.processedCount;

  return (
    <section aria-label="Итог и оплата" className="overflow-hidden rounded-lg border border-line bg-sheet">
      <div className="border-t-4 border-ink px-5 pb-5 pt-4 sm:px-6">
        {priced === 0 ? (
          <>
            <h2 className="text-sm font-medium text-muted">Итого по заявке</h2>
            <p className="mt-1 text-xl font-semibold">Посчитаем после подбора</p>
            <p className="mt-1 text-sm text-muted">Цены появятся по мере подбора позиций</p>
          </>
        ) : (
          <>
            <h2 className="text-sm font-medium text-muted">
              {order.isTotalFinal ? "Итого по заявке" : "Итого по оценённым позициям"}
            </h2>
            <p className="mt-0.5 text-[2rem] font-semibold leading-tight tracking-[-0.02em] tabular">
              {formatRub(order.totalKopecks)}
            </p>
            <p className="mt-1 text-sm text-muted">
              {order.isTotalFinal
                ? `Все ${countPositions(order.totalCount)}, итог окончательный`
                : `Оценено ${priced} из${NBSP}${order.totalCount}, итог предварительный`}
            </p>
          </>
        )}

        {note && (
          <p className="mt-3 rounded-md bg-paper px-3 py-2.5 text-sm leading-relaxed">{note}</p>
        )}
      </div>

      <div className="border-t border-line px-5 py-5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-medium text-muted">Оплата</h2>
          <PaymentBadge status={order.paymentStatus} />
        </div>

        {invoice ? (
          <>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[0.9375rem]">
              <dt className="text-muted">Счёт</dt>
              <dd className="text-right font-medium">{invoice.number}</dd>
              <dt className="text-muted">Сумма</dt>
              <dd className="text-right tabular">{formatRub(invoice.amountKopecks)}</dd>
              <dt className="text-muted">В счёте</dt>
              <dd className="text-right">{countPositions(invoice.positionsCount)}</dd>
            </dl>
            {/* Рыжая кнопка — только пока счёт ждёт оплаты и в блоке статуса нет своей главной кнопки. */}
            <InvoiceLink
              invoice={invoice}
              variant={!invoice.isPaid && !order.buyerAction?.required ? "primary" : "secondary"}
              className="mt-4 w-full"
            />
            {invoice.isTraining && invoice.note && (
              <p className="mt-2 text-xs leading-relaxed text-muted">{invoice.note}</p>
            )}
          </>
        ) : (
          <p className="mt-2 text-[0.9375rem] leading-relaxed">
            Счёт выставим, когда подберём товары. Он появится здесь и придёт на почту.
          </p>
        )}
      </div>
    </section>
  );
}
