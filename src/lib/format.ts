/** Неразрывный пробел: сумма и «₽» не разъезжаются по строкам. */
export const NBSP = "\u00A0";

/**
 * 13178600 → «131 786,00 ₽».
 *
 * Копейки — целые числа, рубли и копейки собираются без деления с плавающей точкой.
 * Разряды разделяются вручную, а не через Intl: на сервере и в браузере ICU может
 * поставить разные пробелы, и React увидит расхождение при гидратации.
 */
export function formatRub(kopecks: number): string {
  const sign = kopecks < 0 ? "-" : "";
  const abs = Math.abs(kopecks);
  const rubles = Math.trunc(abs / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  const cents = (abs % 100).toString().padStart(2, "0");

  return `${sign}${rubles},${cents}${NBSP}₽`;
}

/** Русские формы слова по числу: plural(5, "позиция", "позиции", "позиций") → «позиций». */
export function plural(n: number, one: string, few: string, many: string): string {
  const mod10 = Math.abs(n) % 10;
  const mod100 = Math.abs(n) % 100;

  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

/** «10 позиций», «1 позиция». */
export function countPositions(n: number): string {
  return `${n}${NBSP}${plural(n, "позиция", "позиции", "позиций")}`;
}

/** «из 10 позиций», «без 1 позиции»: форма после предлогов «из», «без», «для». */
export function countPositionsGenitive(n: number): string {
  return `${n}${NBSP}${plural(n, "позиции", "позиций", "позиций")}`;
}

/** [1,2,3,4,8,10] → «1–4, 8, 10». */
export function formatPositions(positions: number[]): string {
  const sorted = [...positions].sort((a, b) => a - b);
  const parts: string[] = [];
  let start = sorted[0];
  let prev = sorted[0];

  for (const n of sorted.slice(1).concat(Number.NaN)) {
    if (n === prev + 1) {
      prev = n;
      continue;
    }
    if (start !== undefined) {
      parts.push(start === prev ? `${start}` : `${start}–${prev}`);
    }
    start = n;
    prev = n;
  }

  return parts.join(", ");
}

/**
 * «3000 мм» не разрывается между числом и единицей: в длинном названии
 * «мм» не должно уехать на отдельную строку.
 */
export function keepUnits(text: string): string {
  return text.replace(/(\d)\s(мм|см|м|кг|л|шт\.)(?=$|[\s,.;)])/g, `$1${NBSP}$2`);
}

/** «2-3 рабочих дня» → «2–3 рабочих дня»: в диапазонах — короткое тире. */
export function typographRange(text: string): string {
  return text.replace(/(\d)\s*-\s*(\d)/g, "$1–$2");
}
