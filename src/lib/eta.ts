import type { OrderItem } from "./order-schema";
import { formatPositions, typographRange } from "./format";

export interface EtaGroup {
  eta: string;
  positions: number[];
}

/** Позиции с одинаковым сроком отгрузки — одной группой, в порядке первого появления. */
export function groupByEta(items: OrderItem[]): EtaGroup[] {
  const groups = new Map<string, number[]>();

  for (const item of items) {
    if (item.shippingEta === null) continue;
    const positions = groups.get(item.shippingEta) ?? [];
    positions.push(item.position);
    groups.set(item.shippingEta, positions);
  }

  return [...groups].map(([eta, positions]) => ({ eta, positions }));
}

/** «2-3 рабочих дня после оплаты» → «2–3 рабочих дня»: точку отсчёта называет само предложение или шапка колонки. */
export function shortEta(eta: string): string {
  return typographRange(eta.replace(/\s*после оплаты\s*$/i, ""));
}

/**
 * Сроки отгрузки одной фразой:
 * «позиции 1–7 — 2–3 рабочих дня, позиции 8–10 — 5–7 рабочих дней».
 */
export function describeShipping(items: OrderItem[]): string | null {
  const groups = groupByEta(items);

  if (groups.length === 0) return null;
  if (groups.length === 1) return shortEta(groups[0].eta);

  return groups
    .map(({ eta, positions }) => {
      const label = positions.length === 1 ? "позиция" : "позиции";
      return `${label} ${formatPositions(positions)} — ${shortEta(eta)}`;
    })
    .join(", ");
}
