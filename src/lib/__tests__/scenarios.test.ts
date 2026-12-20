import { describe, expect, it } from "vitest";
import { DEFAULT_SCENARIO, parseScenario, SCENARIOS, scenarioFromPathname, scenarioHref } from "../scenarios";

describe("адреса демо-состояний", () => {
  it("исходное состояние живёт на главной", () => {
    expect(scenarioHref(DEFAULT_SCENARIO)).toBe("/");
    expect(scenarioFromPathname("/")).toBe(DEFAULT_SCENARIO);
  });

  it.each(SCENARIOS.map(({ id }) => id))("%s: адрес и обратный разбор сходятся", (id) => {
    expect(scenarioFromPathname(scenarioHref(id))).toBe(id);
  });

  it("принимает путь и без завершающего слеша", () => {
    expect(scenarioFromPathname("/state/offer_ready")).toBe("offer_ready");
  });

  it("не узнаёт чужие пути и выдуманные состояния", () => {
    expect(scenarioFromPathname("/state/unknown/")).toBeNull();
    expect(scenarioFromPathname("/demo/orders/")).toBeNull();
    expect(parseScenario("OFFER_READY")).toBeNull();
    expect(parseScenario(null)).toBeNull();
  });
});
