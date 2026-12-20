import { describe, expect, it } from "vitest";
import { DEMO_ORDERS } from "../demo-orders";
import { DEFAULT_SCENARIO, SCENARIOS, type ScenarioId } from "../scenarios";

/**
 * Демо-данные выгружаются из API, но фронтенд не верит им на слово:
 * суммы, счётчики и счёт должны сходиться в каждом состоянии.
 */
const EXPECTED: Record<ScenarioId, { stage: string; payment: string; processed: number; total: number }> = {
  received: { stage: "received", payment: "not_invoiced", processed: 0, total: 0 },
  matching_started: { stage: "matching", payment: "not_invoiced", processed: 4, total: 5_473_400 },
  matching_partial: { stage: "matching", payment: "unpaid", processed: 9, total: 13_178_600 },
  offer_ready: { stage: "offer_ready", payment: "unpaid", processed: 10, total: 14_118_600 },
  paid: { stage: "preparing", payment: "paid", processed: 10, total: 14_118_600 },
  shipped: { stage: "shipped", payment: "paid", processed: 10, total: 14_118_600 },
  completed: { stage: "completed", payment: "paid", processed: 10, total: 14_118_600 },
};

describe.each(SCENARIOS.map(({ id }) => id))("демо-состояние %s", (id) => {
  const order = DEMO_ORDERS[id];
  const expected = EXPECTED[id];

  it("на своём этапе и с ожидаемым статусом оплаты", () => {
    expect(order.stage).toBe(expected.stage);
    expect(order.paymentStatus).toBe(expected.payment);
  });

  it("итог равен сумме строк с ценой, а строка — цене на количество", () => {
    const priced = order.items.filter((item) => item.lineTotalKopecks !== null);
    for (const item of priced) {
      expect(item.lineTotalKopecks).toBe((item.unitPriceKopecks ?? 0) * item.quantity);
    }
    expect(order.totalKopecks).toBe(priced.reduce((sum, item) => sum + (item.lineTotalKopecks ?? 0), 0));
    expect(order.totalKopecks).toBe(expected.total);
  });

  it("счётчики совпадают с позициями", () => {
    const matched = order.items.filter((item) => item.status === "matched");
    expect(order.totalCount).toBe(order.items.length);
    expect(order.processedCount).toBe(matched.length);
    expect(order.processedCount).toBe(expected.processed);
    expect(order.isTotalFinal).toBe(order.processedCount === order.totalCount);
  });

  it("позиция в подборе не выглядит бесплатной: у неё нет ни цены, ни суммы", () => {
    for (const item of order.items.filter((it) => it.status === "pending")) {
      expect(item.unitPriceKopecks).toBeNull();
      expect(item.lineTotalKopecks).toBeNull();
      expect(item.supplierName).toBeNull();
    }
  });

  it("счёт выставлен ровно на оценённые позиции", () => {
    if (order.invoice === null) {
      expect(order.paymentStatus).toBe("not_invoiced");
      return;
    }
    expect(order.invoice.amountKopecks).toBe(order.totalKopecks);
    expect(order.invoice.positionsCount).toBe(order.processedCount);
    expect(order.invoice.isPaid).toBe(order.paymentStatus === "paid");
    expect(order.invoice.downloadUrl).toMatch(/^\/demo\/invoices\/invoice-.+\.pdf$/);
  });
});

describe("исходное состояние", () => {
  it("совпадает с выгрузкой учётной системы", () => {
    const order = DEMO_ORDERS[DEFAULT_SCENARIO];
    expect(order.number).toBe("853933");
    expect(order.totalCount).toBe(10);
    expect(order.processedCount).toBe(9);
    expect(order.totalKopecks).toBe(13_178_600);

    const pending = order.items.filter((item) => item.status === "pending");
    expect(pending).toHaveLength(1);
    expect(pending[0]).toMatchObject({ position: 10, clientName: "Тройник DN160/110 45°", quantity: 4 });
  });
});
