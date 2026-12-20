import { describeOrder, type YourMove } from "@/lib/describe-order";
import type { Order } from "@/lib/order-schema";
import { AlertIcon, CheckIcon } from "@/components/ui/icons";
import { InvoiceLink } from "./InvoiceLink";
import { StagePipeline } from "./StagePipeline";

/** Блок «Что происходит»: статус словами, шкала этапов, что дальше и что нужно от покупателя. */
export function StatusPanel({ order }: { order: Order }) {
  const story = describeOrder(order);

  return (
    <section
      aria-labelledby="status-headline"
      className="flex flex-1 flex-col rounded-lg border border-line bg-sheet px-5 py-6 sm:px-7 sm:py-7"
    >
      <h2 id="status-headline" className="text-[1.375rem] font-semibold leading-tight tracking-[-0.01em] sm:text-2xl">
        {story.headline}
      </h2>
      <p className="mt-2 max-w-[62ch] text-[1.0625rem] leading-relaxed text-ink/85">{story.now}</p>

      <div className="mt-7 sm:mt-10">
        <StagePipeline order={order} />
      </div>

      <div className="mt-7 grid gap-4 border-t border-line pt-6 sm:mt-9 md:grid-cols-2 md:gap-6">
        {story.next && (
          <div>
            <h3 className="text-sm font-medium text-muted">Что дальше</h3>
            <p className="mt-1 max-w-[52ch] leading-relaxed">{story.next}</p>
          </div>
        )}
        <YourMoveCallout move={story.yourMove} order={order} />
      </div>
    </section>
  );
}

function YourMoveCallout({ move, order }: { move: YourMove; order: Order }) {
  if (move.kind === "none") {
    return (
      <div>
        <h3 className="text-sm font-medium text-muted">От вас</h3>
        <p className="mt-1 flex gap-2 leading-relaxed">
          <CheckIcon className="mt-1 shrink-0 text-ok" />
          <span>{move.text}</span>
        </p>
      </div>
    );
  }

  const required = move.kind === "required";

  return (
    <div
      className={`rounded-md p-4 ${
        required ? "border-l-4 border-pipe bg-pipe-soft" : "border border-dashed border-line-strong bg-paper/60"
      }`}
    >
      <h3 className={`flex items-center gap-1.5 text-sm font-medium ${required ? "text-pipe-deep" : "text-muted"}`}>
        {required && <AlertIcon />}
        {required ? "Нужно ваше действие" : "От вас — по желанию"}
      </h3>
      <p className="mt-1 font-semibold">{move.title}</p>
      <p className="mt-1 leading-relaxed">{move.text}</p>
      {order.invoice && (
        <InvoiceLink invoice={order.invoice} variant={required ? "primary" : "secondary"} className="mt-3" />
      )}
    </div>
  );
}
