import completed from "../../public/demo/orders/853933/completed.json";
import matchingPartial from "../../public/demo/orders/853933/matching_partial.json";
import matchingStarted from "../../public/demo/orders/853933/matching_started.json";
import offerReady from "../../public/demo/orders/853933/offer_ready.json";
import paid from "../../public/demo/orders/853933/paid.json";
import received from "../../public/demo/orders/853933/received.json";
import shipped from "../../public/demo/orders/853933/shipped.json";
import { type Order, orderResponseSchema } from "./order-schema";
import type { ScenarioId } from "./scenarios";

/**
 * Статичные срезы заявки. Файлы выгружены из API командой `php artisan demo:export`,
 * поэтому это ровно то, что вернул бы бэкенд. Схема проверяется при загрузке модуля:
 * если формат разойдётся с API, сборка упадёт, а не покажет кривую страницу.
 */
const raw: Record<ScenarioId, unknown> = {
  received,
  matching_started: matchingStarted,
  matching_partial: matchingPartial,
  offer_ready: offerReady,
  paid,
  shipped,
  completed,
};

export const DEMO_ORDERS = Object.fromEntries(
  Object.entries(raw).map(([id, json]) => [id, orderResponseSchema.parse(json).data]),
) as Record<ScenarioId, Order>;
