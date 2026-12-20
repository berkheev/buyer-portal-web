"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { SCENARIOS, scenarioFromPathname, scenarioHref } from "@/lib/scenarios";

/**
 * Полоса демо-режима над кабинетом: одна заявка на разных этапах.
 * Это обычные ссылки на статичные страницы, поэтому состояние можно открыть по адресу,
 * вернуться кнопкой «Назад» и посмотреть без JavaScript.
 *
 * Живёт в корневом layout, чтобы не перерисовываться при переходах:
 * на телефоне список прокручивается вбок, и прокрутка сохраняется.
 */
export function ScenarioSwitcher() {
  const pathname = usePathname();
  const active = scenarioFromPathname(pathname);
  const listRef = useRef<HTMLUListElement>(null);

  // Выбранное состояние должно быть видно и на узком экране, когда страницу открыли по ссылке.
  useEffect(() => {
    const list = listRef.current;
    const current = list?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!list || !current) return;

    const left = current.offsetLeft - list.offsetLeft;
    const right = left + current.offsetWidth;
    if (left < list.scrollLeft || right > list.scrollLeft + list.clientWidth) {
      list.scrollLeft = left - 16;
    }
  }, [active]);

  return (
    <nav aria-labelledby="demo-switcher-title" className="bg-ink text-white">
      <div className="mx-auto flex max-w-[76rem] flex-col gap-2 px-4 py-2.5 sm:px-6 md:flex-row md:items-center md:gap-5">
        <div className="shrink-0 leading-tight">
          <p id="demo-switcher-title" className="text-sm font-semibold">
            Демо-режим
          </p>
          <p className="text-[0.8125rem] text-white/70">Одна заявка на разных этапах</p>
        </div>

        <ul ref={listRef} className="demo-chips -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-0.5 md:mx-0 md:px-0">
          {SCENARIOS.map((scenario) => {
            const current = scenario.id === active;
            return (
              <li key={scenario.id} className="shrink-0">
                <Link
                  href={scenarioHref(scenario.id)}
                  scroll={false}
                  aria-current={current ? "page" : undefined}
                  className={`inline-flex min-h-9 items-center rounded-full border px-3 text-sm whitespace-nowrap transition-colors ${
                    current
                      ? "border-white bg-white font-medium text-ink"
                      : "border-white/25 text-white/85 hover:border-white/70 hover:text-white"
                  }`}
                >
                  {scenario.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
