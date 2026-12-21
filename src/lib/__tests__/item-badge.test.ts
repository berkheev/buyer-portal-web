import { describe, expect, it } from "vitest";
import { DEMO_ORDERS } from "../demo-orders";
import { itemBadge } from "../item-badge";

describe("itemBadge", () => {
  it("подписывает плитки товаров углом или диаметром", () => {
    expect(DEMO_ORDERS.offer_ready.items.map(itemBadge)).toEqual([
      "Ø110",
      "Ø110",
      "45°",
      "87°",
      "Т45",
      "Ø110",
      "Ø110",
      "Ø160",
      "Ø110",
      "Т45",
    ]);
  });

  it("берёт название покупателя, пока товар не подобран", () => {
    const [item] = DEMO_ORDERS.received.items;
    expect(itemBadge({ ...item, clientName: "Труба НПВХ SN4 Ду110, 3 м" })).toBe("Ø110");
  });

  it("без угла и диаметра — номер позиции", () => {
    const [item] = DEMO_ORDERS.received.items;
    expect(itemBadge({ ...item, position: 7, clientName: "Герметик сантехнический" })).toBe("7");
  });
});
