import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// Builds the real pages with a pretend login and no database, so they can be opened from one link.
export default defineConfig({
  root: at("."),
  base: "./",
  build: { outDir: at("./dist"), emptyOutDir: true, assetsInlineLimit: 0 },
  resolve: {
    alias: [
      { find: /^@\/i18n\/navigation$/, replacement: at("./fake/navigation.tsx") },
      { find: /^@\/app\/actions\/(auth|profile)$/, replacement: at("./fake/actions.ts") },
      { find: /^next\/image$/, replacement: at("./fake/image.tsx") },
      { find: /^next-intl$/, replacement: "use-intl" },
      { find: /^next-intl\/routing$/, replacement: at("./fake/routing.ts") },
      { find: /^@\//, replacement: at("../../src") + "/" },
    ],
  },
});
