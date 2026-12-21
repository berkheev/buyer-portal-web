import { countPositions, formatRub, keepUnits, NBSP, typographRange } from "@/lib/format";
import { itemBadge } from "@/lib/item-badge";
import type { Order, OrderItem, Stage } from "@/lib/order-schema";
import { isShipped } from "@/lib/stages";
import { CheckIcon, SearchIcon } from "@/components/ui/icons";

/**
 * Состав заявки, как корзина в магазине: что предлагаем, сколько и почём, когда отгрузим.
 * Под названием товара — как позицию назвал покупатель: названия у него и у поставщика разные.
 * В широкой карточке строки встают в колонки, в узкой — в две строки под названием.
 */
export function ItemsSection({ order }: { order: Order }) {
  const { processedCount: matched, totalCount: total } = order;

  return (
    <section aria-labelledby="items-title" className="card items-card px-4 pb-2 pt-5 sm:px-5 sm:pt-6">
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-1 sm:px-3">
        <h2 id="items-title" className="text-[1.0625rem] font-extrabold">
          Состав заявки
        </h2>
        <p className="text-[0.8125rem] text-muted">
          {matched === total
            ? `Подобраны все ${countPositions(total)}`
            : `Подобрано ${matched} из${NBSP}${countPositions(total)}`}
        </p>
      </header>

      <div aria-hidden className="items-head mt-4 px-3 text-xs font-semibold text-muted">
        <span className="items-head-product">Товар</span>
        <span className="text-right">Кол-во и цена</span>
        <span className="text-right">Сумма</span>
        <span>Отгрузка</span>
      </div>

      <ol className="mt-2">
        {order.items.map((item) => (
          <ItemRow key={item.position} item={item} stage={order.stage} />
        ))}
      </ol>
    </section>
  );
}

function ItemRow({ item, stage }: { item: OrderItem; stage: Stage }) {
  const matched = item.status === "matched";

  return (
    <li className="item border-t border-line-soft px-1 py-4 sm:px-3" data-status={item.status}>
      <span aria-hidden className="item-tile tabular" data-pending={matched ? undefined : ""}>
        {matched ? itemBadge(item) : <SearchIcon width={20} height={20} strokeWidth={1.75} />}
      </span>

      <div className="item-product min-w-0">
        <span className="sr-only">Позиция {item.position}. </span>
        {matched ? (
          <>
            <p className="product-name text-sm font-bold leading-snug">
              {keepUnits(item.supplierName ?? item.clientName)}
            </p>
            <p className="product-name mt-1 text-xs leading-snug text-muted">
              Вы просили: {keepUnits(item.clientName)}
            </p>
            {item.supplierSku && <p className="mt-0.5 text-xs leading-snug text-muted">Артикул {item.supplierSku}</p>}
          </>
        ) : (
          <>
            <p className="product-name text-sm font-bold leading-snug">{keepUnits(item.clientName)}</p>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="inline-flex min-h-[1.375rem] items-center rounded-full bg-wait-soft px-2 text-xs font-bold text-wait">
                {stage === "received" ? "Ждёт подбора" : "Подбираем товар"}
              </span>
              <span className="text-xs text-muted">цена и срок появятся после подбора</span>
            </p>
          </>
        )}
      </div>

      <ItemFacts item={item} stage={stage} />
    </li>
  );
}

/**
 * Количество, цена, сумма и срок. Подписи нужны скринридеру и узкому экрану;
 * в широкой карточке их заменяет шапка колонок.
 */
function ItemFacts({ item, stage }: { item: OrderItem; stage: Stage }) {
  const matched = item.status === "matched";

  return (
    <dl className="item-facts text-[0.8125rem] leading-snug">
      <div className="item-fact-qty">
        <dt className="sr-only">Количество</dt>
        <dd className="tabular">
          {item.quantity}
          {NBSP}
          {item.unit}
        </dd>
      </div>

      {item.unitPriceKopecks !== null && (
        <div className="item-fact-price">
          <dt className="sr-only">Цена за {item.unit}</dt>
          <dd className="tabular">
            по{NBSP}
            {formatRub(item.unitPriceKopecks)}
          </dd>
        </div>
      )}

      <div className="item-fact-sum">
        <dt className="sr-only">Сумма</dt>
        {item.lineTotalKopecks !== null ? (
          <dd className="whitespace-nowrap text-sm font-extrabold tabular">{formatRub(item.lineTotalKopecks)}</dd>
        ) : (
          <dd className="text-muted">не входит в итог</dd>
        )}
      </div>

      <div className="item-fact-eta">
        <dt className="item-fact-label">Отгрузка</dt>
        <dd className="text-body">
          {isShipped(stage) && matched ? (
            <span className="inline-flex items-center gap-1 font-semibold text-ok">
              <CheckIcon className="shrink-0" />
              {stage === "completed" ? "Получено" : "Отгружено"}
            </span>
          ) : item.shippingEta !== null ? (
            typographRange(item.shippingEta)
          ) : (
            <span className="text-muted">после подбора</span>
          )}
        </dd>
      </div>
    </dl>
  );
}
