import { NBSP } from "@/lib/format";
import type { Order } from "@/lib/order-schema";
import { STAGE_INFO } from "@/lib/stages";
import { ItemsSection } from "./ItemsSection";
import { PayerCard } from "./PayerCard";
import { StatusPanel } from "./StatusPanel";
import { PaymentBadge, SummaryCard } from "./SummaryCard";

/**
 * Страница заявки. Порядок блоков — порядок вопросов покупателя:
 * что с заявкой → сколько стоит и где счёт → что подобрано.
 * Шапка как у счёта: номер слева, плательщик справа. На телефоне плательщик уходит в конец.
 */
export function OrderView({ order }: { order: Order }) {
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-6">
      <header className="min-w-0 lg:self-end">
        <h1 className="text-[2rem] font-semibold leading-tight tracking-[-0.02em] sm:text-[2.5rem]">
          Заявка №{NBSP}
          <span className="tabular">{order.number}</span>
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-2.5 py-0.5 text-sm font-medium text-white">
            <span
              aria-hidden
              className={`size-1.5 rounded-full ${order.stage === "completed" ? "bg-ok-soft" : "bg-pipe"}`}
            />
            {STAGE_INFO[order.stage].title}
          </span>
          <PaymentBadge status={order.paymentStatus} />
        </div>
      </header>

      <div className="order-last min-w-0 lg:order-none">
        <PayerCard payer={order.payer} />
      </div>

      <div className="flex min-w-0 flex-col">
        <StatusPanel order={order} />
      </div>

      <div className="min-w-0">
        <SummaryCard order={order} />
      </div>

      <div className="min-w-0 lg:col-span-2">
        <ItemsSection order={order} />
      </div>
    </div>
  );
}
