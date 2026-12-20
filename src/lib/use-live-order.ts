"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchOrder, OrderLoadError } from "./api";
import type { Order } from "./order-schema";
import type { ScenarioId } from "./scenarios";

export type LiveOrderState =
  | { status: "loading"; order: Order | null }
  | { status: "ready"; order: Order }
  | { status: "error"; order: Order | null; error: OrderLoadError };

export interface UseLiveOrderResult {
  state: LiveOrderState;
  reload: () => void;
}

interface Loaded {
  key: string;
  order: Order | null;
  error: OrderLoadError | null;
}

/**
 * Заявка из API. Пока идёт повторная загрузка, показываем прежние данные.
 * При возвращении на вкладку перечитываем заявку: статус мог измениться,
 * а подписанная ссылка на счёт — устареть.
 *
 * Состояние загрузки не хранится отдельно, а выводится из того, к какому запросу
 * относятся последние данные: так не нужен setState в теле эффекта.
 */
export function useLiveOrder(scenario: ScenarioId | null): UseLiveOrderResult {
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState<Loaded>({ key: "", order: null, error: null });
  const key = `${scenario ?? "-"}#${attempt}`;

  useEffect(() => {
    const controller = new AbortController();

    fetchOrder(scenario, controller.signal)
      .then((order) => setLoaded({ key, order, error: null }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const loadError =
          error instanceof OrderLoadError ? error : new OrderLoadError("Нет связи с сервером", "network");
        setLoaded((prev) => ({ key, order: prev.order, error: loadError }));
      });

    return () => controller.abort();
  }, [scenario, key]);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") setAttempt((n) => n + 1);
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  let state: LiveOrderState;
  if (loaded.key !== key) {
    state = { status: "loading", order: loaded.order };
  } else if (loaded.error !== null) {
    state = { status: "error", order: loaded.order, error: loaded.error };
  } else {
    state = { status: "ready", order: loaded.order as Order };
  }

  return { state, reload };
}
