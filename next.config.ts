import type { NextConfig } from "next";

/**
 * Сайт собирается в статичные файлы (`out/`) и публикуется на любом статическом хостинге.
 * NEXT_PUBLIC_BASE_PATH — префикс, если сайт живёт не в корне домена, например на GitHub Pages.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  // `/state/paid/` → `state/paid/index.html`: такие пути без настроек открываются на любом хостинге.
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
