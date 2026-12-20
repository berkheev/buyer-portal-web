import type { Order } from "@/lib/order-schema";
import { STAGES } from "@/lib/order-schema";
import { PAYMENT_GATE_AFTER, STAGE_INFO, stageIndex } from "@/lib/stages";
import { NBSP } from "@/lib/format";
import { CheckIcon, ValveIcon } from "@/components/ui/icons";
import type { CSSProperties } from "react";

type StepState = "done" | "current" | "upcoming";

const STATE_TEXT: Record<StepState, string> = {
  done: "пройден",
  current: "сейчас",
  upcoming: "впереди",
};

/** Короткая подпись под текущим этапом. */
function currentNote(order: Order): string | null {
  switch (order.stage) {
    case "matching":
      return `${order.processedCount} из${NBSP}${order.totalCount}`;
    case "offer_ready":
      return "ждём оплату";
    default:
      return null;
  }
}

/**
 * Насколько заполнен участок трубы после этапа.
 * Пройденные — целиком; участок после «Подбора» заполняется по доле подобранных позиций.
 */
function segmentFill(index: number, current: number, order: Order): number {
  if (index < current) return 1;
  if (index > current) return 0;
  if (order.stage === "matching" && order.totalCount > 0) {
    return order.processedCount / order.totalCount;
  }
  return 0;
}

export function StagePipeline({ order }: { order: Order }) {
  const current = stageIndex(order.stage);
  const paid = order.paymentStatus === "paid";
  const note = currentNote(order);

  return (
    <ol className="pipeline" aria-label="Этапы обработки заявки">
      {STAGES.map((stage, index) => {
        // Выполненная заявка — конец пути: последний этап пройден, а не «в процессе».
        const state: StepState =
          index < current || order.stage === "completed" ? "done" : index === current ? "current" : "upcoming";
        const isLast = index === STAGES.length - 1;
        const fill = segmentFill(index, current, order);

        return (
          <li
            key={stage}
            className="pipeline-step"
            data-state={state}
            data-gate={stage === PAYMENT_GATE_AFTER || undefined}
            aria-current={state === "current" ? "step" : undefined}
          >
            <span className="pipeline-joint">{state === "done" && <CheckIcon width={14} height={14} />}</span>

            {!isLast && (
              <span className="pipeline-segment" style={{ "--fill": fill } as CSSProperties} aria-hidden>
                {stage === PAYMENT_GATE_AFTER && (
                  <span className="pipeline-valve" data-open={paid} title="Отгрузка — только после оплаты">
                    <ValveIcon width={12} height={12} />
                    <span className="pipeline-valve-label">{paid ? "оплачено" : "оплата"}</span>
                  </span>
                )}
              </span>
            )}

            <span className="min-w-0">
              <span
                className={`block text-[0.9375rem] leading-snug ${
                  state === "upcoming" ? "text-muted" : "font-semibold text-ink"
                }`}
              >
                {STAGE_INFO[stage].step}
                <span className="sr-only">, {STATE_TEXT[state]}</span>
              </span>
              {state === "current" && note && (
                <span className="block text-sm leading-snug text-pipe-deep tabular">{note}</span>
              )}
              {stage === "preparing" && state === "upcoming" && (
                <span className="block text-sm leading-snug text-muted">после оплаты</span>
              )}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
