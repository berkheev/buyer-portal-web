import type { OrderItem } from "./order-schema";

/**
 * Короткая подпись на плитке товара, чтобы строку узнавали с первого взгляда:
 * угол фасонной части или диаметр трубы. «Отвод … DN110, 45°» → «45°»,
 * «Тройник … 45°» → «Т45», остальное по диаметру → «Ø110». Ничего не нашли — номер позиции.
 */
export function itemBadge(item: OrderItem): string {
  const name = item.supplierName ?? item.clientName;
  const angle = /(\d{2,3})\s?°/u.exec(name)?.[1];

  if (angle && /^отвод/iu.test(name)) return `${angle}°`;
  if (angle && /^тройник/iu.test(name)) return `Т${angle}`;

  const diameter = /(?:DN|Ду)\s?(\d{2,4})/iu.exec(name)?.[1];
  return diameter ? `Ø${diameter}` : String(item.position);
}
