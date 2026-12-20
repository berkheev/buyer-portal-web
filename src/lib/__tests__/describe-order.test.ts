import { describe, expect, it } from "vitest";
import { DEMO_ORDERS } from "../demo-orders";
import { describeOrder, describeTotal } from "../describe-order";
import { describeShipping, groupByEta } from "../eta";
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
      "Позиция 10 «Тройник DN160/110 45°» без цены и в итог не входит. Когда подберём её, итог вырастет — пришлём обновлённый счёт.",
    );
  });

  it("говорит о нескольких позициях во множественном числе", () => {
    expect(plain(describeTotal(DEMO_ORDERS.matching_started))).toBe(
      "Ещё 6 позиций без цены и в итог не входят. Когда подберём их, итог вырастет.",
    );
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

  it("один срок на все позиции — без перечисления номеров", () => {
    const items = DEMO_ORDERS.offer_ready.items.map((item) => ({ ...item, shippingEta: "2-3 рабочих дня после оплаты" }));
    expect(describeShipping(items)).toBe("2–3 рабочих дня");
  });
});
