import { API_URL } from "@/lib/config";
import { DEMO_ORDERS } from "@/lib/demo-orders";
import { DEFAULT_SCENARIO, type ScenarioId } from "@/lib/scenarios";
import { LiveOrder } from "./LiveOrder";
import { OrderPage } from "./OrderPage";

/**
 * Откуда брать заявку, решается при сборке.
 * Без NEXT_PUBLIC_API_URL — статичное демо: страница целиком рендерится на этапе сборки
 * из выгруженных JSON, в браузер уходит готовый HTML без данных в бандле.
 * С адресом API — заявка загружается в браузере, `scenario: null` значит «как в базе».
 */
export function OrderScreen({ scenario }: { scenario: ScenarioId | null }) {
  if (API_URL !== null) {
    return <LiveOrder scenario={scenario} />;
  }

  return <OrderPage order={DEMO_ORDERS[scenario ?? DEFAULT_SCENARIO]} />;
}
