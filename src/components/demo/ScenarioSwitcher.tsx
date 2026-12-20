"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { PAGE_WIDTH } from "@/components/layout/AppChrome";
import { SCENARIOS, scenarioFromPathname, scenarioHref } from "@/lib/scenarios";

/**
 * Полоса демо-режима под шапкой: одна заявка на разных этапах.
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
    <nav aria-labelledby="demo-switcher-title">
      <div
        className={`mx-auto flex w-full ${PAGE_WIDTH} flex-col gap-2 px-4 pb-3 sm:px-8 md:flex-row md:items-center md:gap-3`}
      >
        <p className="shrink-0 text-[0.8125rem] leading-tight text-muted">
          <span id="demo-switcher-title" className="font-semibold text-ink">
            Демо-режим
          </span>
          <span className="md:sr-only">: одна заявка на разных этапах</span>
        </p>

        <ul ref={listRef} className="demo-pills -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-0.5 md:mx-0 md:flex-wrap md:px-0">
          {SCENARIOS.map((scenario) => {
            const current = scenario.id === active;
            return (
              <li key={scenario.id} className="shrink-0">
                <Link
                  href={scenarioHref(scenario.id)}
                  scroll={false}
                  aria-current={current ? "page" : undefined}
                  className={`inline-flex min-h-9 items-center rounded-full px-3.5 text-[0.8125rem] font-semibold whitespace-nowrap transition-colors ${
                    current
                      ? "bg-accent-soft text-accent-deep"
                      : "bg-[#f1f5f9] text-body hover:bg-line hover:text-ink md:bg-transparent md:hover:bg-[#f1f5f9]"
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
