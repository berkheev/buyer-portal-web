"use client";

import { useEffect } from "react";
import { AppFooter, AppMain } from "@/components/layout/AppChrome";
import { AlertIcon } from "@/components/ui/icons";
import type { OrderLoadError } from "@/lib/api";
import type { ScenarioId } from "@/lib/scenarios";
import { useLiveOrder } from "@/lib/use-live-order";
import { OrderPage } from "./OrderPage";

/** Что сказать покупателю, если заявку не удалось загрузить, и есть ли смысл пробовать снова. */
const ERROR_TEXT: Record<OrderLoadError["kind"], { title: string; text: string; retry: boolean }> = {
  not_found: {
    title: "Заявка не найдена",
    text: "Проверьте ссылку из письма: возможно, она скопировалась не целиком.",
    retry: false,
  },
  network: {
    title: "Нет связи с сервером",
    text: "Проверьте подключение к интернету и попробуйте ещё раз.",
    retry: true,
  },
  server: {
    title: "Сервер не ответил",
    text: "Ошибка на стороне сервера. Попробуйте ещё раз через минуту.",
    retry: true,
  },
  format: {
    title: "Не удалось прочитать заявку",
    text: "Сервер прислал данные в неожиданном формате. Обновите страницу; если не поможет, напишите менеджеру.",
    retry: true,
  },
};

function RetryButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-11 items-center rounded-xl border border-line-strong bg-sheet px-4 font-bold hover:border-ink"
    >
      Попробовать ещё раз
    </button>
  );
}

/** Заявка из API (сборка с NEXT_PUBLIC_API_URL). В статичном демо этот компонент не используется. */
export function LiveOrder({ scenario }: { scenario: ScenarioId | null }) {
  const { state, reload } = useLiveOrder(scenario);
  const number = state.order?.number;

  useEffect(() => {
    if (number) document.title = `Заявка №${number} — Кабинет покупателя`;
  }, [number]);

  if (state.order !== null) {
    const failed = state.status === "error" ? ERROR_TEXT[state.error.kind] : null;
    const notice = failed && (
      <div
        role="alert"
        className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-danger/30 bg-danger-soft px-5 py-4"
      >
        <p>
          <span className="font-semibold">Не удалось обновить заявку.</span> {failed.text} Ниже — последние
          загруженные данные.
        </p>
        {failed.retry && <RetryButton onClick={reload} />}
      </div>
    );

    return <OrderPage order={state.order} notice={notice} busy={state.status === "loading"} />;
  }

  return (
    <>
      <AppMain busy={state.status === "loading"}>
        {state.status === "error" ? (
          <section role="alert" className="card max-w-xl px-6 py-7">
            <h1 className="flex items-center gap-2 text-2xl font-extrabold">
              <AlertIcon width={22} height={22} className="text-danger" />
              {ERROR_TEXT[state.error.kind].title}
            </h1>
            <p className="mt-2 leading-relaxed">{ERROR_TEXT[state.error.kind].text}</p>
            {ERROR_TEXT[state.error.kind].retry && (
              <div className="mt-5">
                <RetryButton onClick={reload} />
              </div>
            )}
          </section>
        ) : (
          <div className="grid gap-5" aria-hidden>
            <div className="h-9 w-72 max-w-full animate-pulse rounded-xl bg-track" />
            <div className="h-44 animate-pulse rounded-[1.25rem] bg-sheet" />
            <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
              <div className="h-96 animate-pulse rounded-[1.25rem] bg-sheet" />
              <div className="h-64 animate-pulse rounded-[1.25rem] bg-sheet" />
            </div>
          </div>
        )}
        {state.status === "loading" && (
          <p role="status" className="sr-only">
            Загружаем заявку
          </p>
        )}
      </AppMain>
      <AppFooter demo={false} />
    </>
  );
}
