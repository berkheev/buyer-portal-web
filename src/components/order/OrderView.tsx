import { NBSP } from "@/lib/format";
import type { Order } from "@/lib/order-schema";
import { ItemsSection } from "./ItemsSection";
import { PayerCard } from "./PayerCard";
import { StageTimeline } from "./StageTimeline";
import { StatusPanel } from "./StatusPanel";
import { SummaryCard } from "./SummaryCard";

/**
 * Страница заявки. Порядок в разметке — порядок на телефоне и вопросов покупателя:
 * что с заявкой и что от меня нужно → что подобрали → сколько стоит и где счёт → как идёт → на кого счёт.
 * На планшете и ноутбуке сводка, этапы и плательщик уходят в правую колонку рядом с составом,
 * на широком экране этапы встают отдельной колонкой слева.
 */
export function OrderView({ order }: { order: Order }) {
  return (
    <div className="flex flex-col gap-4 sm:gap-5 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_auto_auto_auto_auto_1fr] lg:items-start lg:gap-6 wide:grid-cols-[16.5rem_minmax(0,1fr)_20rem] wide:grid-rows-[auto_auto_auto_auto_1fr]">
      <h1 className="text-2xl font-extrabold leading-tight tracking-[-0.02em] sm:text-[1.875rem] lg:col-span-full lg:row-start-1">
        Заявка №{NBSP}
        <span className="tabular">{order.number}</span>
      </h1>

      <div className="min-w-0 lg:col-span-full lg:row-start-2">
        <StatusPanel order={order} />
      </div>

      <div className="min-w-0 lg:col-start-1 lg:row-start-3 lg:row-end-[-1] wide:col-start-2">
        <ItemsSection order={order} />
      </div>

      <div className="min-w-0 lg:col-start-2 lg:row-start-3 wide:col-start-3">
        <SummaryCard order={order} />
      </div>

      <div className="min-w-0 lg:col-start-2 lg:row-start-4 wide:col-start-1 wide:row-start-3 wide:row-end-[-1]">
        <StageTimeline order={order} />
      </div>

      <div className="min-w-0 lg:col-start-2 lg:row-start-5 wide:col-start-3 wide:row-start-4">
        <PayerCard payer={order.payer} />
      </div>
    </div>
  );
}
