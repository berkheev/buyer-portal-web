/**
 * Мини-сервер статичной сборки для e2e: отдаёт `out/` так же, как статический хостинг —
 * папка → index.html, неизвестный путь → 404.html с кодом 404, учитывает NEXT_PUBLIC_BASE_PATH.
 * Без зависимостей, только для тестов.
 */
import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve, sep } from "node:path";

const root = resolve(process.argv[2] ?? "out");
const port = Number(process.argv[3] ?? process.env.PORT ?? 4173);
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
};

function fileFor(urlPath) {
  const target = normalize(join(root, decodeURIComponent(urlPath)));
  if (target !== root && !target.startsWith(root + sep)) return null;
  try {
    const stat = statSync(target);
    if (stat.isFile()) return target;
    if (stat.isDirectory()) {
      const index = join(target, "index.html");
      return statSync(index).isFile() ? index : null;
    }
  } catch {
    return null;
  }
  return null;
}

function send(res, status, file) {
  res.writeHead(status, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(res);
}

createServer((req, res) => {
  const { pathname } = new URL(req.url ?? "/", "http://localhost");

  if (basePath && pathname !== basePath && !pathname.startsWith(`${basePath}/`)) {
    return send(res, 404, join(root, "404.html"));
  }

  const file = fileFor(pathname.slice(basePath.length) || "/");
  if (file) return send(res, 200, file);
  return send(res, 404, join(root, "404.html"));
}).listen(port, () => {
  console.log(`Статичная сборка ${root} — http://localhost:${port}${basePath}/`);
});
