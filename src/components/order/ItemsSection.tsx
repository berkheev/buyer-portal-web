import type { ReactNode } from "react";
import { pendingItems } from "@/lib/describe-order";
import { countPositions, countPositionsGenitive, formatRub, keepUnits, NBSP, typographRange } from "@/lib/format";
import type { Order, OrderItem, Stage } from "@/lib/order-schema";
import { isShipped } from "@/lib/stages";
import { CheckIcon, SearchIcon } from "@/components/ui/icons";

/**
 * Позиции заявки. У каждой строки — пара «что просили» и «что предлагаем»:
 * названия у покупателя и поставщика разные, связь должна читаться сразу.
 */
export function ItemsSection({ order }: { order: Order }) {
  const { processedCount: matched, totalCount: total } = order;
  const pending = total - matched;
  const complete = matched === total;

  return (
    <section aria-labelledby="items-title" className="rounded-lg border border-line bg-sheet">
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 px-5 pb-4 pt-5 sm:px-6">
        <div>
          <h2 id="items-title" className="text-xl font-semibold">
            Позиции заявки
          </h2>
          <p className="mt-0.5 text-[0.9375rem] text-muted">
            {complete
              ? `Подобраны все ${countPositions(total)}`
              : `Подобрано ${matched} из ${total}, в подборе ${countPositions(pending)}`}
          </p>
        </div>
        <div className="w-full max-w-56 sm:w-56" aria-hidden>
          <div className="progress-pipe" data-complete={complete}>
            <span style={{ transform: `scaleX(${total > 0 ? matched / total : 0})` }} />
          </div>
        </div>
      </header>

      <div
        aria-hidden
        className="items-columns hidden gap-x-5 border-y border-line bg-paper/70 px-6 py-2 text-[0.8125rem] font-medium text-muted lg:grid"
      >
        <span>№</span>
        <span>Ваш запрос и наше предложение</span>
        <span className="text-right">Кол-во</span>
        <span className="text-right">Цена</span>
        <span className="text-right">Сумма</span>
        <span>Отгрузка</span>
      </div>

      <ol className="divide-y divide-line border-t border-line lg:border-t-0">
        {order.items.map((item) => (
          <ItemRow key={item.position} item={item} stage={order.stage} />
        ))}
      </ol>

      {matched > 0 && <ItemsTotal order={order} />}
    </section>
  );
}

/** Итог под таблицей, в колонке «Сумма»: видно, что он складывается из строк выше. */
function ItemsTotal({ order }: { order: Order }) {
  const pending = pendingItems(order);
  const without =
    pending.length === 0
      ? null
      : pending.length === 1
        ? `без позиции ${pending[0].position}`
        : `без ${countPositionsGenitive(pending.length)} в${NBSP}подборе`;

  return (
    <div className="items-columns flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1 rounded-b-lg border-t border-line-strong bg-paper/50 px-5 py-4 sm:px-6 lg:grid">
      <p className="font-medium lg:col-span-4 lg:text-right">
        {order.isTotalFinal ? "Итого" : "Итого по оценённым позициям"}
      </p>
      <p className="text-lg font-semibold tabular lg:text-right">{formatRub(order.totalKopecks)}</p>
      {without && <p className="w-full text-sm text-muted lg:w-auto">{without}</p>}
    </div>
  );
}

function ItemRow({ item, stage }: { item: OrderItem; stage: Stage }) {
  const matched = item.status === "matched";
  const shipped = isShipped(stage);

  return (
    <li className="item grid gap-x-3 gap-y-4 px-5 py-5 sm:px-6 lg:gap-x-5" data-status={item.status}>
      <span className="pt-0.5 text-[0.9375rem] font-medium text-muted tabular" aria-hidden>
        {item.position}
      </span>

      <div className="match min-w-0" data-status={item.status}>
        <span className="sr-only">Позиция {item.position}. </span>
        <div className="match-row" data-kind="request">
          <span className="match-dot" aria-hidden />
          <div className="min-w-0">
            <span className="block text-[0.8125rem] text-muted">Ваш запрос</span>
            <p className="product-name leading-snug text-ink/80">{keepUnits(item.clientName)}</p>
          </div>
        </div>

        {matched ? (
          <div className="match-row" data-kind="offer">
            <span className="match-dot" aria-hidden />
            <div className="min-w-0">
              <span className="block text-[0.8125rem] text-muted">Предлагаем</span>
              <p className="product-name font-semibold leading-snug">{keepUnits(item.supplierName ?? "")}</p>
              {item.supplierSku && (
                <p className="mt-0.5 text-[0.8125rem] text-muted">Артикул {item.supplierSku}</p>
              )}
            </div>
          </div>
        ) : (
          <div className="match-row" data-kind="pending">
            <span className="match-dot" aria-hidden />
            <div className="pending-box flex gap-2 px-3 py-2.5 text-[0.9375rem] leading-snug">
              <SearchIcon className="mt-0.5 shrink-0 text-muted" />
              <p>
                <span className="font-medium">{stage === "received" ? "Ждёт подбора." : "Подбираем товар."}</span>{" "}
                <span className="text-muted">Цена и срок появятся, когда менеджер найдёт подходящую позицию.</span>
              </p>
            </div>
          </div>
        )}
      </div>

      <dl className="item-facts grid grid-cols-2 gap-x-4 gap-y-3 border-t border-dashed border-line pt-4 sm:grid-cols-4 lg:contents">
        <Fact label="Количество" align>
          <span className="tabular">
            {item.quantity}
            {NBSP}
            {item.unit}
          </span>
        </Fact>

        <Fact label={`Цена за ${item.unit}`} align>
          {item.unitPriceKopecks !== null ? (
            <span className="tabular">{formatRub(item.unitPriceKopecks)}</span>
          ) : (
            <span className="text-muted">ещё не оценена</span>
          )}
        </Fact>

        <Fact label="Сумма" align>
          {item.lineTotalKopecks !== null ? (
            <span className="font-semibold tabular">{formatRub(item.lineTotalKopecks)}</span>
          ) : (
            <span className="text-muted">не входит в итог</span>
          )}
        </Fact>

        <Fact label="Отгрузка">
          {shipped && matched ? (
            <span className="inline-flex items-center gap-1.5 text-ok">
              <CheckIcon className="shrink-0" />
              {stage === "completed" ? "Получено" : "Отгружено"}
            </span>
          ) : item.shippingEta !== null ? (
            typographRange(item.shippingEta)
          ) : (
            <span className="text-muted">срок назовём после подбора</span>
          )}
        </Fact>
      </dl>
    </li>
  );
}

/** Подписи видны на телефоне; в широкой таблице их заменяет шапка колонок, но для скринридера они остаются. */
function Fact({ label, align = false, children }: { label: string; align?: boolean; children: ReactNode }) {
  return (
    <div className={`min-w-0 ${align ? "lg:text-right" : ""}`}>
      <dt className="text-[0.8125rem] text-muted lg:sr-only">{label}</dt>
      <dd className="text-[0.9375rem] leading-snug">{children}</dd>
    </div>
  );
}
