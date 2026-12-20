import { describe, expect, it } from "vitest";
import {
  countPositions,
  countPositionsGenitive,
  formatPositions,
  formatRub,
  keepUnits,
  NBSP,
  plural,
  typographRange,
} from "../format";

/** В ожиданиях пишем обычные пробелы, а сравниваем с неразрывными. */
const nb = (text: string) => text.replaceAll(" ", NBSP);

describe("formatRub", () => {
  it("форматирует итог из исходных данных", () => {
    expect(formatRub(13_178_600)).toBe(nb("131 786,00 ₽"));
  });

  it("не теряет копейки и ведущие нули", () => {
    expect(formatRub(0)).toBe(nb("0,00 ₽"));
    expect(formatRub(5)).toBe(nb("0,05 ₽"));
    expect(formatRub(203_800)).toBe(nb("2 038,00 ₽"));
    expect(formatRub(100_000_001)).toBe(nb("1 000 000,01 ₽"));
  });

  it("показывает знак у отрицательной суммы", () => {
    expect(formatRub(-150)).toBe(nb("-1,50 ₽"));
  });

  it("не разрывает строку между суммой и знаком рубля", () => {
    expect(formatRub(13_178_600)).not.toMatch(/ /);
  });
});

describe("plural", () => {
  it.each([
    [1, "позиция"],
    [2, "позиции"],
    [4, "позиции"],
    [5, "позиций"],
    [11, "позиций"],
    [12, "позиций"],
    [14, "позиций"],
    [21, "позиция"],
    [22, "позиции"],
    [25, "позиций"],
    [111, "позиций"],
    [0, "позиций"],
  ])("%i → %s", (n, form) => {
    expect(plural(n, "позиция", "позиции", "позиций")).toBe(form);
  });

  it("собирает число со словом", () => {
    expect(countPositions(10)).toBe(nb("10 позиций"));
    expect(countPositions(1)).toBe(nb("1 позиция"));
    expect(countPositionsGenitive(1)).toBe(nb("1 позиции"));
    expect(countPositionsGenitive(10)).toBe(nb("10 позиций"));
  });
});

describe("formatPositions", () => {
  it("сворачивает подряд идущие номера в диапазоны", () => {
    expect(formatPositions([1, 2, 3, 4, 8, 10])).toBe("1–4, 8, 10");
    expect(formatPositions([8, 9, 10, 1, 2])).toBe("1–2, 8–10");
  });

  it("справляется с одним номером и пустым списком", () => {
    expect(formatPositions([7])).toBe("7");
    expect(formatPositions([])).toBe("");
  });
});

describe("typographRange", () => {
  it("ставит короткое тире в диапазоне чисел", () => {
    expect(typographRange("2-3 рабочих дня")).toBe("2–3 рабочих дня");
    expect(typographRange("5 - 7 рабочих дней")).toBe("5–7 рабочих дней");
  });

  it("не трогает дефисы в словах и артикулах", () => {
    expect(typographRange("DEMO-001")).toBe("DEMO-001");
  });
});

describe("keepUnits", () => {
  it("склеивает число с единицей измерения", () => {
    expect(keepUnits("Труба DN160 SN4, 3000 мм")).toBe(`Труба DN160 SN4, 3000${NBSP}мм`);
    expect(keepUnits("Труба DN160, 3 м")).toBe(`Труба DN160, 3${NBSP}м`);
    expect(keepUnits("8 шт.")).toBe(`8${NBSP}шт.`);
  });

  it("не трогает слова, которые начинаются как единица", () => {
    expect(keepUnits("DN110 муфта")).toBe("DN110 муфта");
    expect(keepUnits("Ду110 мастика")).toBe("Ду110 мастика");
  });
});
