import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import completed from "../../../public/demo/orders/853933/completed.json";

/** config.ts читает переменные при импорте, поэтому модуль грузим заново после подмены окружения. */
async function loadApi(env: Record<string, string> = {}) {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_API_URL", "https://api.example.test/api/v1/");
  vi.stubEnv("NEXT_PUBLIC_ORDER_KEY", "demo-853933");
  for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value);
  return import("../api");
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

describe("fetchOrder", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("запрашивает заявку по ключу и передаёт демо-сценарий", async () => {
    const { fetchOrder } = await loadApi();
    fetchMock.mockResolvedValue(json(completed));

    const order = await fetchOrder("completed");

    expect(order.stage).toBe("completed");
    const url = new URL(String(fetchMock.mock.calls[0][0]));
    expect(url.origin + url.pathname).toBe("https://api.example.test/api/v1/orders/demo-853933");
    expect(url.searchParams.get("scenario")).toBe("completed");
  });

  it("без сценария запрашивает заявку как есть", async () => {
    const { fetchOrder } = await loadApi();
    fetchMock.mockResolvedValue(json(completed));

    await fetchOrder(null);

    expect(new URL(String(fetchMock.mock.calls[0][0])).searchParams.has("scenario")).toBe(false);
  });

  it("с выключенным демо-режимом сценарий не отправляет", async () => {
    const { fetchOrder } = await loadApi({ NEXT_PUBLIC_DEMO_SCENARIOS: "false" });
    fetchMock.mockResolvedValue(json(completed));

    await fetchOrder("paid");

    expect(new URL(String(fetchMock.mock.calls[0][0])).searchParams.has("scenario")).toBe(false);
  });

  it.each([
    [404, "not_found"],
    [422, "server"],
    [500, "server"],
  ])("ответ %i → ошибка %s", async (status, kind) => {
    const { fetchOrder, OrderLoadError } = await loadApi();
    fetchMock.mockResolvedValue(json({ message: "ошибка" }, status));

    const error = await fetchOrder(null).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(OrderLoadError);
    expect(error).toMatchObject({ kind });
  });

  it("сеть недоступна → network", async () => {
    const { fetchOrder } = await loadApi();
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));

    await expect(fetchOrder(null)).rejects.toMatchObject({ kind: "network" });
  });

  it("ответ не по контракту → format, а не сломанная страница", async () => {
    const { fetchOrder } = await loadApi();
    fetchMock.mockResolvedValue(json({ data: { number: 853933 } }));

    await expect(fetchOrder(null)).rejects.toMatchObject({ kind: "format" });
  });
});
