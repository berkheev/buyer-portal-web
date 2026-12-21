import { describeSteps, type StepState } from "@/lib/describe-order";
import type { Order } from "@/lib/order-schema";
import { STAGE_INFO } from "@/lib/stages";
import { CheckIcon } from "@/components/ui/icons";

/** Для скринридера: состояние этапа словами, раз цвет и кружок он не увидит. */
const STATE_TEXT: Record<StepState, string> = {
  done: "пройден",
  current: "сейчас",
  upcoming: "впереди",
};

/**
 * «Как идёт заявка»: все этапы сверху вниз, пройденные закрашены, текущий обведён.
 * Под каждым — что на нём сделано или чего ждать, у сборки — что она начнётся после оплаты.
 */
export function StageTimeline({ order }: { order: Order }) {
  return (
    <section aria-labelledby="timeline-title" className="card p-5 sm:p-6">
      <h2 id="timeline-title" className="text-[1.0625rem] font-extrabold">
        Как идёт заявка
      </h2>

      <ol className="timeline mt-4" aria-label="Этапы обработки заявки">
        {describeSteps(order).map((step) => (
          <li
            key={step.stage}
            className="timeline-step"
            data-state={step.state}
            aria-current={step.state === "current" ? "step" : undefined}
          >
            <span className="timeline-dot">
              {step.state === "done" && <CheckIcon width={12} height={12} strokeWidth={2.6} />}
            </span>
            <span className="min-w-0">
              <span
                className={`block text-[0.9375rem] leading-snug ${
                  step.state === "current"
                    ? "font-bold text-accent-deep"
                    : step.state === "done"
                      ? "font-bold"
                      : "font-semibold text-body"
                }`}
              >
                {STAGE_INFO[step.stage].step}
                <span className="sr-only">, {STATE_TEXT[step.state]}</span>
              </span>
              <span
                className={`mt-0.5 block text-[0.8125rem] leading-snug ${
                  step.waitsForPayment ? "font-semibold text-wait" : "text-muted"
                }`}
              >
                {step.note}
              </span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
