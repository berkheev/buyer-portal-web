import { describe, expect, it } from "vitest";
import { DEMO_ORDERS } from "../demo-orders";
import { describeOrder, describeSteps, describeTotal } from "../describe-order";
import { describeShipping, groupByEta, shortEta } from "../eta";
import { NBSP } from "../format";
import type { Order } from "../order-schema";

const plain = (text: string | null) => text?.replaceAll(NBSP, " ") ?? null;

describe("describeOrder", () => {
  it("принятая заявка: ничего не нужно, обещаем письмо", () => {
    const story = describeOrder(DEMO_ORDERS.received);
    expect(story.headline).toBe("Заявка принята, скоро начнём подбор");
    expect(plain(story.now)).toContain("из 10 позиций");
    expect(story.next).toContain("buyer@example.com");
    expect(story.yourMove.kind).toBe("none");
  });

  it("начало подбора без счёта: показываем прогресс и ничего не просим", () => {
    const story = describeOrder(DEMO_ORDERS.matching_started);
    expect(plain(story.headline)).toBe("Подбираем товары: готово 4 из 10");
    expect(plain(story.now)).toContain("Ещё 6 позиций в работе");
    expect(story.yourMove.kind).toBe("none");
  });

  it("9 из 10 со счётом: оплата по желанию, называем позицию в подборе", () => {
    const story = describeOrder(DEMO_ORDERS.matching_partial);
    expect(plain(story.headline)).toBe("Подобрали 9 из 10 позиций");
    expect(story.now).toContain("Позицию 10 «Тройник DN160/110 45°» ещё подбираем");
    expect(story.yourMove).toMatchObject({ kind: "optional", title: "Можно оплатить заранее" });
    expect(plain(story.yourMove.text)).toContain("131 786,00 ₽");
  });

  it("предложение готово: оплата обязательна, сроки по группам позиций", () => {
    const story = describeOrder(DEMO_ORDERS.offer_ready);
    expect(story.yourMove).toMatchObject({ kind: "required", title: "Оплатите счёт DEMO-853933-2" });
    expect(plain(story.now)).toContain("141 186,00 ₽");
    expect(story.next).toContain("позиции 1–7 — 2–3 рабочих дня, позиции 8–10 — 5–7 рабочих дней");
  });

  it.each(["paid", "shipped", "completed"] as const)("после оплаты (%s) от покупателя ничего не ждём", (id) => {
    expect(describeOrder(DEMO_ORDERS[id]).yourMove.kind).toBe("none");
  });

  it("выполненная заявка без следующего шага", () => {
    expect(describeOrder(DEMO_ORDERS.completed).next).toBeNull();
  });

  it("подбор со счётом на все позиции: не обещаем отдельный счёт на то, чего нет", () => {
    const base = DEMO_ORDERS.offer_ready;
    const story = describeOrder({
      ...base,
      stage: "matching",
      isTotalFinal: false,
      buyerAction: { type: "pay_invoice", required: false },
    });
    expect(story.now).toContain("проверяем предложение");
    expect(story.next).not.toContain("Подберём");
    expect(story.yourMove.kind).toBe("optional");
    expect(story.yourMove.text).not.toContain("отдельным счётом");
  });

  it("счёт по готовым позициям оплачен заранее: говорим об оплате, а остаток выставим отдельно", () => {
    const base = DEMO_ORDERS.matching_partial;
    const story = describeOrder({
      ...base,
      paymentStatus: "paid",
      buyerAction: null,
      invoice: base.invoice && { ...base.invoice, isPaid: true },
    });
    expect(plain(story.now)).toContain("Счёт на 9 позиций оплачен");
    expect(story.next).toContain("позицию 10, выставим отдельный счёт");
    expect(story.yourMove).toEqual({ kind: "none", text: "Ничего не нужно: оплата получена." });
  });

  it("предложение готово, но счёт уже оплачен: оплатить не просим", () => {
    const base = DEMO_ORDERS.offer_ready;
    const story = describeOrder({
      ...base,
      paymentStatus: "paid",
      buyerAction: null,
      invoice: base.invoice && { ...base.invoice, isPaid: true },
    });
    expect(story.headline).toBe("Оплата получена, скоро начнём сборку");
    expect(story.yourMove.kind).toBe("none");
  });

  it("предложение готово, а API не ждёт действия: кнопку оплаты не показываем", () => {
    expect(describeOrder({ ...DEMO_ORDERS.offer_ready, buyerAction: null }).yourMove.kind).toBe("none");
  });

  it("если оценённые позиции уже оплачены, оплатить заранее больше не предлагаем", () => {
    const base = DEMO_ORDERS.matching_partial;
    const paidEarly: Order = {
      ...base,
      paymentStatus: "paid",
      buyerAction: null,
      invoice: base.invoice && { ...base.invoice, isPaid: true },
    };
    expect(describeOrder(paidEarly).yourMove.kind).toBe("none");
  });
});

describe("describeTotal", () => {
  it("объясняет, почему итог может вырасти", () => {
    expect(describeTotal(DEMO_ORDERS.matching_partial)).toBe(
      "Когда подберём позицию 10, итог вырастет — пришлём обновлённый счёт.",
    );
  });

  it("о нескольких позициях говорит без номеров, а без счёта не обещает новый", () => {
    expect(describeTotal(DEMO_ORDERS.matching_started)).toBe("Когда подберём оставшиеся позиции, итог вырастет.");
  });

  it("молчит, когда итог окончательный или ещё не посчитан", () => {
    expect(describeTotal(DEMO_ORDERS.offer_ready)).toBeNull();
    expect(describeTotal(DEMO_ORDERS.received)).toBeNull();
  });

  it("не пишет про «0 позиций без цены», когда всё подобрано, а итог не подтверждён", () => {
    expect(describeTotal({ ...DEMO_ORDERS.offer_ready, isTotalFinal: false })).toBeNull();
  });
});

describe("сроки отгрузки", () => {
  it("группирует позиции с одинаковым сроком", () => {
    expect(groupByEta(DEMO_ORDERS.matching_partial.items)).toEqual([
      { eta: "2-3 рабочих дня после оплаты", positions: [1, 2, 3, 4, 5, 6, 7] },
      { eta: "5-7 рабочих дней после оплаты", positions: [8, 9] },
    ]);
  });

  it("описывает сроки одной фразой", () => {
    expect(describeShipping(DEMO_ORDERS.matching_partial.items)).toBe(
      "позиции 1–7 — 2–3 рабочих дня, позиции 8–9 — 5–7 рабочих дней",
    );
  });

  it("без подобранных позиций сроков нет", () => {
    expect(describeShipping(DEMO_ORDERS.received.items)).toBeNull();
  });

  it("короткий срок — без «после оплаты» и с коротким тире", () => {
    expect(shortEta("2-3 рабочих дня после оплаты")).toBe("2–3 рабочих дня");
    expect(shortEta("под заказ")).toBe("под заказ");
  });

  it("один срок на все позиции — без перечисления номеров", () => {
    const items = DEMO_ORDERS.offer_ready.items.map((item) => ({ ...item, shippingEta: "2-3 рабочих дня после оплаты" }));
    expect(describeShipping(items)).toBe("2–3 рабочих дня");
  });
});

describe("describeSteps", () => {
  const states = (order: Order) => describeSteps(order).map((step) => step.state);

  it("подбор: первый этап пройден, второй сейчас, сборка ждёт оплаты", () => {
    const steps = describeSteps(DEMO_ORDERS.matching_partial);
    expect(states(DEMO_ORDERS.matching_partial)).toEqual(["done", "current", "upcoming", "upcoming", "upcoming", "upcoming"]);
    expect(plain(steps[0].note)).toBe("10 позиций в списке");
    expect(plain(steps[1].note)).toBe("Готово 9 из 10");
    expect(steps[3]).toMatchObject({ stage: "preparing", note: "Начнём после оплаты", waitsForPayment: true });
  });

  it("предложение без оплаты ждёт её, после оплаты сборка уже не ждёт", () => {
    expect(describeSteps(DEMO_ORDERS.offer_ready)[2]).toMatchObject({ state: "current", note: "Ждём оплату" });

    const paid = describeSteps(DEMO_ORDERS.paid);
    expect(paid[2]).toMatchObject({ state: "done", note: "Счёт оплачен" });
    expect(paid[3]).toMatchObject({ state: "current", note: "Комплектуем на складе", waitsForPayment: false });
  });

  it("предложение без счёта: выставляем его", () => {
    const order: Order = { ...DEMO_ORDERS.offer_ready, invoice: null, paymentStatus: "not_invoiced", buyerAction: null };
    expect(describeSteps(order)[2].note).toBe("Выставляем счёт");
  });

  it("выполненная заявка: пройдены все этапы, текущего нет", () => {
    const steps = describeSteps(DEMO_ORDERS.completed);
    expect(steps.every((step) => step.state === "done")).toBe(true);
    expect(steps.at(-1)?.note).toBe("Заказ получен");
  });

  it("принятая заявка: подбор ещё впереди", () => {
    const steps = describeSteps(DEMO_ORDERS.received);
    expect(steps[0]).toMatchObject({ state: "current", note: "Скоро начнём подбор" });
    expect(steps[1]).toMatchObject({ state: "upcoming", note: "Подберём товары под ваш список" });
  });
});
