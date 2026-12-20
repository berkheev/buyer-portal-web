import type { ReactNode } from "react";
import { AppFooter, AppMain } from "@/components/layout/AppChrome";
import type { Order } from "@/lib/order-schema";
import { OrderView } from "./OrderView";

/** Страница кабинета с заявкой. `notice` — сообщение над заявкой, например об ошибке обновления. */
export function OrderPage({ order, notice, busy }: { order: Order; notice?: ReactNode; busy?: boolean }) {
  return (
    <>
      <AppMain busy={busy}>
        {notice}
        <OrderView order={order} />
      </AppMain>
      <AppFooter demo={order.payer.isFictional || order.invoice?.isTraining === true} />
    </>
  );
}
