/**
 * Настройки сборки. Переменные NEXT_PUBLIC_* подставляются при `next build`,
 * поэтому читаются строго через process.env.ИМЯ.
 */

/** Адрес API, например https://api.example.com/api/v1. Не задан — работаем на статичных демо-данных. */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/+$/, "") || null;

/** Ключ доступа к заявке — часть ссылки, которую покупатель получает в письме. */
export const ORDER_KEY = process.env.NEXT_PUBLIC_ORDER_KEY || "demo-853933";

/** Префикс путей, если сайт живёт не в корне домена (GitHub Pages: /buyer-portal-web). */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Показывать переключатель демо-состояний. */
export const DEMO_SWITCHER = process.env.NEXT_PUBLIC_DEMO_SCENARIOS !== "false";

/** Абсолютные пути от корня сайта дополняем префиксом, внешние ссылки не трогаем. */
export function withBasePath(url: string): string {
  return url.startsWith("/") && !url.startsWith("//") ? `${BASE_PATH}${url}` : url;
}
