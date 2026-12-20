import type { Order, OrderItem, Stage } from "./order-schema";
import { STAGES } from "./order-schema";
import { describeShipping } from "./eta";
import { countPositions, countPositionsGenitive, formatRub, NBSP, plural } from "./format";
import { stageIndex } from "./stages";

/** Что от покупателя нужно прямо сейчас. */
export type YourMove =
  | { kind: "none"; text: string }
  | { kind: "optional" | "required"; title: string; text: string };

/** Статус заявки человеческими словами: что происходит, что дальше, нужно ли что-то от покупателя. */
export interface OrderStory {
  headline: string;
  now: string;
  next: string | null;
  yourMove: YourMove;
}

export function pendingItems(order: Order): OrderItem[] {
  return order.items.filter((item) => item.status === "pending");
}

/** «По 9 позициям», «по 1 позиции». */
function byPositions(n: number): string {
  return `${n}${NBSP}${plural(n, "позиции", "позициям", "позициям")}`;
}

function quoted(item: OrderItem): string {
  return `${item.position} «${item.clientName}»`;
}

function shippingSentence(order: Order): string {
  const shipping = describeShipping(order.items);
  return shipping === null
    ? "Сроки отгрузки по каждой позиции — в списке."
    : `Сроки считаем от дня оплаты: ${shipping}.`;
}

/** «позицию 10» или «оставшиеся позиции» — то, что ещё подбираем. */
function restOf(pending: OrderItem[]): string {
  return pending.length === 1 ? `позицию ${pending[0].position}` : "оставшиеся позиции";
}

function describeMatching(order: Order): OrderStory {
  const { totalCount: n, processedCount: k, invoice } = order;
  const pending = pendingItems(order);
  const allMatched = pending.length === 0;
  const email = order.payer.email;

  const stillMatching = allMatched
    ? "Все позиции подобраны, проверяем предложение перед отправкой."
    : pending.length === 1
      ? `Позицию ${quoted(pending[0])} ещё подбираем.`
      : `Ещё ${countPositions(pending.length)} в работе.`;

  // Счёта ещё нет — от покупателя ничего не ждём.
  if (invoice === null) {
    return {
      headline: `Подбираем товары: готово ${k} из${NBSP}${n}`,
      now: `Цены и сроки по подобранным позициям уже видны в списке. ${stillMatching}`,
      next: `Когда подберём всё, выставим счёт и пришлём письмо на ${email}.`,
      yourMove: { kind: "none", text: "Ничего не нужно: мы напишем, когда предложение будет готово." },
    };
  }

  const headline = `Подобрали ${k} из${NBSP}${countPositionsGenitive(n)}`;

  // Счёт по готовым позициям покупатель уже оплатил заранее.
  if (invoice.isPaid) {
    return {
      headline,
      now: `Счёт на ${countPositions(invoice.positionsCount)} оплачен, готовим их к отгрузке. ${stillMatching}`,
      next: allMatched
        ? `Напишем на ${email}, когда заказ уйдёт в сборку.`
        : `Подберём ${restOf(pending)}, выставим отдельный счёт и напишем на ${email}.`,
      yourMove: { kind: "none", text: "Ничего не нужно: оплата получена." },
    };
  }

  const now = allMatched
    ? `Цены и сроки по всем позициям уже в списке, счёт выставлен. ${stillMatching}`
    : `По ${byPositions(k)} уже есть цены и сроки, на них выставлен счёт. ${stillMatching}`;
  const next = allMatched
    ? `Пришлём итоговое предложение на ${email}.`
    : `Подберём ${pending.length === 1 ? "последнюю позицию" : "остальное"}, обновим итог и счёт и напишем на ${email}.`;

  if (order.buyerAction === null) {
    return {
      headline,
      now,
      next,
      yourMove: { kind: "none", text: "Ничего не нужно: мы напишем, когда предложение будет готово." },
    };
  }

  // По оценённым позициям есть неоплаченный счёт: оплатить можно сразу, не дожидаясь остальных.
  const amount = formatRub(invoice.amountKopecks);
  return {
    headline,
    now,
    next,
    yourMove: {
      kind: order.buyerAction.required ? "required" : "optional",
      title: order.buyerAction.required ? `Оплатите счёт ${invoice.number}` : "Можно оплатить заранее",
      text: allMatched
        ? `Если товары подходят, оплатите счёт на ${amount} — отгрузку начнём сразу после оплаты.`
        : `Если подобранные товары подходят, оплатите счёт на ${amount} — отгрузку начнём сразу после оплаты, а ${restOf(pending)} выставим отдельным счётом. Или дождитесь полного предложения.`,
    },
  };
}

/** Предложение готово: что нужно от покупателя, зависит от счёта и от того, что о нём говорит API. */
function describeOfferReady(order: Order): OrderStory {
  const { invoice } = order;
  const total = formatRub(order.totalKopecks);
  const scope = `Подобрали все ${countPositions(order.totalCount)}, итог окончательный: ${total}.`;

  if (invoice === null) {
    return {
      headline: "Предложение готово, выставляем счёт",
      now: scope,
      next: `Счёт придёт на ${order.payer.email}. После оплаты соберём и отгрузим заказ.`,
      yourMove: { kind: "none", text: "Ничего не нужно: счёт пришлём на почту." },
    };
  }

  if (invoice.isPaid) {
    return {
      headline: "Оплата получена, скоро начнём сборку",
      now: `${scope} Счёт оплачен.`,
      next: `${shippingSentence(order)} Сообщим, когда передадим заказ в доставку.`,
      yourMove: { kind: "none", text: "Ничего не нужно: оплата получена." },
    };
  }

  const story = {
    headline: "Предложение готово, ждём оплату",
    now: `${scope} Счёт выставлен.`,
    next: `После оплаты соберём и отгрузим заказ. ${shippingSentence(order)}`,
  };

  if (order.buyerAction === null) {
    return { ...story, yourMove: { kind: "none", text: "Ничего не нужно: мы напишем, если что-то понадобится." } };
  }

  return {
    ...story,
    yourMove: {
      kind: order.buyerAction.required ? "required" : "optional",
      title: `Оплатите счёт ${invoice.number}`,
      text: `Проверьте подобранные товары и оплатите ${formatRub(invoice.amountKopecks)}. Если какая-то позиция не подходит, напишите менеджеру до оплаты — подберём замену.`,
    },
  };
}

export function describeOrder(order: Order): OrderStory {
  const n = order.totalCount;

  switch (order.stage) {
    case "received":
      return {
        headline: "Заявка принята, скоро начнём подбор",
        now: `Получили список из${NBSP}${countPositionsGenitive(n)}. Менеджер сопоставит каждую позицию с товарами поставщиков и посчитает цены и сроки.`,
        next: `Когда предложение будет готово, пришлём письмо на ${order.payer.email}.`,
        yourMove: { kind: "none", text: "Ничего не нужно: мы напишем, когда будет что проверить." },
      };

    case "matching":
      return describeMatching(order);

    case "offer_ready":
      return describeOfferReady(order);

    case "preparing":
      return {
        headline: "Оплата получена, готовим отгрузку",
        now: "Комплектуем заказ на складе.",
        next: `${shippingSentence(order)} Сообщим, когда передадим заказ в доставку.`,
        yourMove: { kind: "none", text: "Ничего не нужно: напишем, когда заказ уедет к вам." },
      };

    case "shipped":
      return {
        headline: "Заказ передан в доставку",
        now: `Все ${countPositions(n)} отгружены.`,
        next: "При получении сверьте количество с накладной. Если чего-то не хватает, напишите менеджеру.",
        yourMove: { kind: "none", text: "Ничего не нужно, пока заказ в пути." },
      };

    case "completed":
      return {
        headline: "Заявка выполнена",
        now: "Заказ получен и оплачен, заявка закрыта.",
        next: null,
        yourMove: { kind: "none", text: "Ничего не нужно." },
      };
  }
}

/**
 * Почему итог ещё может измениться. null — итог окончательный.
 * Что именно без цены, видно строкой выше в сводке, поэтому здесь — только чего ждать.
 */
export function describeTotal(order: Order): string | null {
  if (order.isTotalFinal) return null;

  // Ни одной цены ещё нет — об этом говорит сам блок итога, пояснять нечего.
  if (order.processedCount === 0) return null;

  const pending = pendingItems(order);
  // Всё подобрано, но итог ещё не подтверждён — обещать рост нечего.
  if (pending.length === 0) return null;

  const invoiceNote = order.invoice ? " — пришлём обновлённый счёт" : "";

  return `Когда подберём ${restOf(pending)}, итог вырастет${invoiceNote}.`;
}

export type StepState = "done" | "current" | "upcoming";

/** Этап на линии «Как идёт заявка»: пройден ли он и что написать под названием. */
export interface StepView {
  stage: Stage;
  state: StepState;
  note: string;
  /** Этап ждёт оплаты: подпись выделяется цветом ожидания. */
  waitsForPayment: boolean;
}

function stepNote(stage: Stage, state: StepState, order: Order): string {
  const paid = order.paymentStatus === "paid";

  switch (stage) {
    case "received":
      return state === "current" ? "Скоро начнём подбор" : `${countPositions(order.totalCount)} в списке`;
    case "matching":
      if (state === "done") return "Все позиции подобраны";
      if (state === "current") return `Готово ${order.processedCount} из${NBSP}${order.totalCount}`;
      return "Подберём товары под ваш список";
    case "offer_ready":
      if (state === "upcoming") return "Цены на все позиции";
      if (paid) return "Счёт оплачен";
      if (state === "done") return "Счёт выставлен";
      return order.invoice === null ? "Выставляем счёт" : "Ждём оплату";
    case "preparing":
      if (state === "done") return "Собрали";
      if (state === "current") return "Комплектуем на складе";
      return paid ? "Оплата получена" : "Начнём после оплаты";
    case "shipped":
      if (state === "done") return "Доставили";
      return state === "current" ? "Заказ едет к вам" : "Передадим в доставку";
    case "completed":
      return state === "upcoming" ? "Заказ у вас" : "Заказ получен";
  }
}

/** Все этапы заявки по порядку: что пройдено, где заявка сейчас и что впереди. */
export function describeSteps(order: Order): StepView[] {
  const current = stageIndex(order.stage);

  return STAGES.map((stage, index) => {
    // Выполненная заявка — конец пути: последний этап пройден, а не «в процессе».
    const state: StepState =
      index < current || order.stage === "completed" ? "done" : index === current ? "current" : "upcoming";

    return {
      stage,
      state,
      note: stepNote(stage, state, order),
      waitsForPayment: stage === "preparing" && state === "upcoming" && order.paymentStatus !== "paid",
    };
  });
}
