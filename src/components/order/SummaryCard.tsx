import { describeTotal, pendingItems } from "@/lib/describe-order";
import { countPositions, formatRub, NBSP } from "@/lib/format";
import type { Order } from "@/lib/order-schema";
import { PAYMENT_LABEL } from "@/lib/stages";
import { InvoiceLink } from "./InvoiceLink";

const PAYMENT_TONE = {
  not_invoiced: "bg-[#f1f5f9] text-body",
  unpaid: "bg-wait-soft text-wait",
  paid: "bg-ok-soft text-ok-deep",
} as const;

function PaymentBadge({ status }: { status: Order["paymentStatus"] }) {
  return (
    <span
      className={`inline-flex min-h-6 items-center rounded-full px-2.5 text-[0.8125rem] font-bold whitespace-nowrap ${PAYMENT_TONE[status]}`}
    >
      {PAYMENT_LABEL[status]}
    </span>
  );
}

/**
 * «Ваш заказ», как итог корзины: из чего складывается сумма, сколько выходит и где счёт.
 * Кнопка оплаты живёт в блоке статуса, здесь счёт — тихой ссылкой, чтобы главная кнопка была одна.
 */
export function SummaryCard({ order }: { order: Order }) {
  const note = describeTotal(order);
  const pending = pendingItems(order);
  const priced = order.processedCount;
  const { invoice } = order;

  return (
    <section aria-labelledby="summary-title" className="card p-5 sm:p-6">
      <h2 id="summary-title" className="text-[1.0625rem] font-extrabold">
        Ваш заказ
      </h2>

      {priced === 0 ? (
        <div className="mt-3">
          <p className="text-sm font-bold">Итого по заявке</p>
          <p className="mt-0.5 text-xl font-extrabold">Посчитаем после подбора</p>
          <p className="mt-1 text-[0.8125rem] leading-relaxed text-muted">Цены появятся по мере подбора позиций</p>
        </div>
      ) : (
        <>
          <dl className="mt-3.5 grid gap-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-body">Товары, {countPositions(priced)}</dt>
              <dd className="font-semibold whitespace-nowrap tabular">{formatRub(order.totalKopecks)}</dd>
            </div>
            {pending.length > 0 && (
              <div className="flex justify-between gap-3">
                <dt className="text-body">
                  {pending.length === 1 ? `Позиция ${pending[0].position}` : `Ещё ${countPositions(pending.length)}`}
                </dt>
                <dd className="font-semibold whitespace-nowrap text-wait">после подбора</dd>
              </div>
            )}
          </dl>

          <div className="mt-3.5 border-t border-line pt-3.5">
            <p className="text-sm font-bold">{order.isTotalFinal ? "Итого по заявке" : "Итого по оценённым позициям"}</p>
            <p className="mt-0.5 text-[1.75rem] font-extrabold leading-tight tracking-[-0.02em] tabular">
              {formatRub(order.totalKopecks)}
            </p>
            <p className="mt-1 text-[0.8125rem] leading-relaxed text-muted">
              {order.isTotalFinal
                ? `Все ${countPositions(order.totalCount)}, итог окончательный`
                : `Оценено ${priced} из${NBSP}${order.totalCount}, итог предварительный. ${note ?? ""}`.trim()}
            </p>
          </div>
        </>
      )}

      <div className="mt-4 rounded-xl bg-surface p-3.5">
        {invoice ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
              <h3 className="text-sm font-bold">Счёт {invoice.number}</h3>
              <PaymentBadge status={order.paymentStatus} />
            </div>
            <p className="mt-1 text-[0.8125rem] leading-relaxed text-body">
              На <span className="whitespace-nowrap tabular">{formatRub(invoice.amountKopecks)}</span>, в счёте{" "}
              {countPositions(invoice.positionsCount)}
            </p>
            <InvoiceLink invoice={invoice} variant="link" />
            {invoice.isTraining && invoice.note && (
              <p className="text-xs leading-relaxed text-muted">{invoice.note}</p>
            )}
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
              <h3 className="text-sm font-bold">Счёт</h3>
              <PaymentBadge status={order.paymentStatus} />
            </div>
            <p className="mt-1 text-[0.8125rem] leading-relaxed text-body">
              Выставим, когда подберём товары. Он появится здесь и придёт на почту.
            </p>
          </>
        )}
      </div>
    </section>
  );
}
