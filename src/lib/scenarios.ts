/**
 * Демо-состояния одной и той же заявки — те же, что отдаёт API по `?scenario=`.
 * Каждое состояние — отдельная статичная страница `/state/<id>/`: её можно открыть
 * по ссылке, она целиком есть в HTML и работает без JavaScript.
 */
export const SCENARIOS = [
  { id: "received", label: "Заявка принята" },
  { id: "matching_started", label: "Подбор начат" },
  { id: "matching_partial", label: "9 из 10 подобрано" },
  { id: "offer_ready", label: "Предложение готово" },
  { id: "paid", label: "Оплачено" },
  { id: "shipped", label: "В пути" },
  { id: "completed", label: "Выполнена" },
] as const;

export type ScenarioId = (typeof SCENARIOS)[number]["id"];

/** Главная страница показывает заявку как в исходных данных: 9 из 10 подобрано, счёт не оплачен. */
export const DEFAULT_SCENARIO: ScenarioId = "matching_partial";

export function parseScenario(value: string | null | undefined): ScenarioId | null {
  return SCENARIOS.find((scenario) => scenario.id === value)?.id ?? null;
}

export function scenarioLabel(id: ScenarioId): string {
  return SCENARIOS.find((scenario) => scenario.id === id)?.label ?? id;
}

/** Адрес страницы состояния. Исходное состояние живёт на главной. */
export function scenarioHref(id: ScenarioId): string {
  return id === DEFAULT_SCENARIO ? "/" : `/state/${id}/`;
}

/** Обратное преобразование: какое состояние показывает страница по этому пути. */
export function scenarioFromPathname(pathname: string): ScenarioId | null {
  if (pathname === "/" || pathname === "") return DEFAULT_SCENARIO;
  const match = /^\/state\/([a-z_]+)\/?$/.exec(pathname);
  return match ? parseScenario(match[1]) : null;
}
