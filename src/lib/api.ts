import { API_URL, DEMO_SWITCHER, ORDER_KEY } from "./config";
import { type Order, orderResponseSchema } from "./order-schema";
import type { ScenarioId } from "./scenarios";

export class OrderLoadError extends Error {
  constructor(
    message: string,
    readonly kind: "not_found" | "network" | "server" | "format",
  ) {
    super(message);
    this.name = "OrderLoadError";
  }
}

/** Загрузка заявки из API. Ответ проверяется по той же схеме, что и демо-данные. */
export async function fetchOrder(scenario: ScenarioId | null, signal?: AbortSignal): Promise<Order> {
  if (API_URL === null) {
    throw new Error("API не настроен: задайте NEXT_PUBLIC_API_URL");
  }

  const url = new URL(`${API_URL}/orders/${encodeURIComponent(ORDER_KEY)}`);
  if (scenario !== null && DEMO_SWITCHER) {
    url.searchParams.set("scenario", scenario);
  }

  let response: Response;
  try {
    response = await fetch(url, { headers: { Accept: "application/json" }, signal, cache: "no-store" });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new OrderLoadError("Нет связи с сервером", "network");
  }

  if (response.status === 404) {
    throw new OrderLoadError("Заявка не найдена", "not_found");
  }
  if (!response.ok) {
    throw new OrderLoadError(`Сервер ответил ошибкой ${response.status}`, "server");
  }

  const parsed = orderResponseSchema.safeParse(await response.json().catch(() => null));
  if (!parsed.success) {
    throw new OrderLoadError("Сервер вернул данные в неожиданном формате", "format");
  }

  return parsed.data.data;
}
