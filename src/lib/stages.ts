import type { PaymentStatus, Stage } from "./order-schema";
import { STAGES } from "./order-schema";

/**
 * Этапы обработки заявки глазами покупателя.
 * Оплата — отдельная ось: она не этап, а условие перехода к отгрузке.
 */
export const STAGE_INFO: Record<Stage, { step: string; title: string }> = {
  received: {
    step: "Заявка принята",
    title: "Заявка принята",
  },
  matching: {
    step: "Подбор товаров",
    title: "Подбираем товары",
  },
  offer_ready: {
    step: "Предложение и счёт",
    title: "Предложение готово",
  },
  preparing: {
    step: "Сборка заказа",
    title: "Готовим отгрузку",
  },
  shipped: {
    step: "В пути",
    title: "Заказ в пути",
  },
  completed: {
    step: "Выполнена",
    title: "Заявка выполнена",
  },
};

export const PAYMENT_LABEL: Record<PaymentStatus, string> = {
  not_invoiced: "Счёт ещё не выставлен",
  unpaid: "Ожидает оплаты",
  paid: "Оплачено",
};

/** Номер этапа на шкале, с нуля. */
export function stageIndex(stage: Stage): number {
  return STAGES.indexOf(stage);
}

/** Этап, после которого нужна оплата: отгрузку готовим только после неё. */
export const PAYMENT_GATE_AFTER: Stage = "offer_ready";

/** Заказ уже передан покупателю (или в доставку). */
export function isShipped(stage: Stage): boolean {
  return stage === "shipped" || stage === "completed";
}
