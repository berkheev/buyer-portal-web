import type { ComponentType, SVGProps } from "react";
import { describeOrder, type YourMove } from "@/lib/describe-order";
import { NBSP } from "@/lib/format";
import type { Order, Stage } from "@/lib/order-schema";
import {
  AlertIcon,
  BoxIcon,
  CheckIcon,
  DocumentIcon,
  InboxIcon,
  SearchIcon,
  TruckIcon,
} from "@/components/ui/icons";
import { InvoiceLink } from "./InvoiceLink";

const STAGE_ICON: Record<Stage, ComponentType<SVGProps<SVGSVGElement>>> = {
  received: InboxIcon,
  matching: SearchIcon,
  offer_ready: DocumentIcon,
  preparing: BoxIcon,
  shipped: TruckIcon,
  completed: CheckIcon,
};

/**
 * Главный блок страницы: что с заявкой сейчас, что будет дальше и что нужно от покупателя.
 * Справа — «ваш ход»: если нужна оплата, там единственная акцентная кнопка страницы.
 */
export function StatusPanel({ order }: { order: Order }) {
  const story = describeOrder(order);
  const Icon = STAGE_ICON[order.stage];
  const done = order.stage === "completed";

  return (
    <section
      aria-labelledby="status-headline"
      className="card flex flex-wrap items-start gap-x-10 gap-y-4 p-5 sm:gap-y-6 sm:px-8 sm:py-7"
    >
      <div className="grid min-w-0 flex-[999_1_30rem] grid-cols-[3rem_minmax(0,1fr)] items-start gap-x-3.5 gap-y-3.5 sm:grid-cols-[3.5rem_minmax(0,1fr)] sm:gap-x-5">
        <span
          aria-hidden
          className={`grid size-12 place-items-center rounded-[0.875rem] sm:size-14 sm:rounded-2xl ${
            done ? "bg-ok-soft text-ok" : "bg-accent-soft text-accent"
          }`}
        >
          <Icon width={26} height={26} strokeWidth={1.6} />
        </span>

        <div className="min-w-0 self-center">
          <h2
            id="status-headline"
            className="text-xl font-extrabold leading-tight tracking-[-0.01em] sm:text-[1.375rem]"
          >
            {story.headline}
          </h2>
          <p className="mt-1 max-w-[64ch] text-[0.9375rem] leading-relaxed text-body">{story.now}</p>
        </div>

        {order.stage === "matching" && (
          <MatchingProgress matched={order.processedCount} total={order.totalCount} />
        )}

        {story.next && (
          <div className="col-span-2 sm:col-span-1 sm:col-start-2">
            <h3 className="text-sm font-bold">Что дальше</h3>
            <p className="mt-0.5 max-w-[64ch] text-sm leading-relaxed text-body">{story.next}</p>
          </div>
        )}
      </div>

      <YourMoveBox move={story.yourMove} order={order} />
    </section>
  );
}

/** Сколько позиций уже подобрано: полоса и число рядом. */
function MatchingProgress({ matched, total }: { matched: number; total: number }) {
  const share = total > 0 ? matched / total : 0;

  return (
    <div className="col-span-2 flex items-center gap-3 sm:col-span-1 sm:col-start-2">
      <div
        role="progressbar"
        aria-label="Подобрано позиций"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={matched}
        aria-valuetext={`${matched} из ${total}`}
        className="progress flex-1"
        data-complete={matched === total}
      >
        <span style={{ transform: `scaleX(${share})` }} />
      </div>
      <span aria-hidden className="text-sm font-bold text-accent-deep tabular">
        {matched} из{NBSP}
        {total}
      </span>
    </div>
  );
}

function YourMoveBox({ move, order }: { move: YourMove; order: Order }) {
  const box = "flex min-w-0 flex-[1_1_18rem] flex-col gap-2 rounded-2xl border p-4 sm:p-5";

  if (move.kind === "none") {
    return (
      <div className={`${box} border-line bg-surface`}>
        <h3 className="flex items-center gap-2 text-[0.9375rem] font-bold">
          <CheckIcon width={18} height={18} strokeWidth={2.2} className="shrink-0 text-ok" />
          От вас
        </h3>
        <p className="text-sm leading-relaxed text-body">{move.text}</p>
      </div>
    );
  }

  const required = move.kind === "required";

  return (
    <div className={`${box} ${required ? "border-accent/35 bg-accent-soft" : "border-line bg-surface"}`}>
      {required && (
        <p className="flex items-center gap-1.5 text-[0.8125rem] font-bold text-accent-deep">
          <AlertIcon className="shrink-0" />
          Нужно ваше действие
        </p>
      )}
      <h3 className="text-[0.9375rem] font-bold">{move.title}</h3>
      <p className="text-sm leading-relaxed text-body">{move.text}</p>
      {order.invoice && <InvoiceLink invoice={order.invoice} className="mt-1" />}
    </div>
  );
}
