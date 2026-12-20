import type { Metadata } from "next";
import { OrderScreen } from "@/components/order/OrderScreen";
import { API_URL } from "@/lib/config";
import { DEMO_ORDERS } from "@/lib/demo-orders";
import { DEFAULT_SCENARIO } from "@/lib/scenarios";

export const metadata: Metadata = {
  title: API_URL ? "Кабинет покупателя" : `Заявка №${DEMO_ORDERS[DEFAULT_SCENARIO].number} — Кабинет покупателя`,
};

/** Заявка в текущем состоянии: в демо — как в исходных данных, с API — как в базе. */
export default function HomePage() {
  return <OrderScreen scenario={null} />;
}
