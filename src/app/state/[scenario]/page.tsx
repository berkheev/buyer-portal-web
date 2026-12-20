import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OrderScreen } from "@/components/order/OrderScreen";
import { DEMO_SWITCHER } from "@/lib/config";
import { DEMO_ORDERS } from "@/lib/demo-orders";
import { parseScenario, SCENARIOS, scenarioLabel } from "@/lib/scenarios";

/** Страницы демо-состояний собираются заранее, других адресов нет. */
export const dynamicParams = false;

export function generateStaticParams() {
  return SCENARIOS.map(({ id }) => ({ scenario: id }));
}

export async function generateMetadata({ params }: PageProps<"/state/[scenario]">): Promise<Metadata> {
  const scenario = parseScenario((await params).scenario);
  if (scenario === null) return {};

  return {
    title: `Заявка №${DEMO_ORDERS[scenario].number}, демо: ${scenarioLabel(scenario).toLowerCase()} — Кабинет покупателя`,
  };
}

export default async function ScenarioPage({ params }: PageProps<"/state/[scenario]">) {
  const scenario = parseScenario((await params).scenario);

  // С выключенным демо-режимом таких страниц нет: показываем только настоящую заявку.
  if (scenario === null || !DEMO_SWITCHER) notFound();

  return <OrderScreen scenario={scenario} />;
}
