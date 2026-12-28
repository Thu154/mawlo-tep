import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import { getSets, withoutAnswers } from "../../content/sets.mjs";

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// Builds the real pages with a pretend login and no database, so they can be opened from one link.
export default defineConfig({
  root: at("."),
  base: "./",
  publicDir: at("../../public"),
  // Gives the preview the practice questions with every answer removed.
  plugins: [{
    name: "practice",
    resolveId: (id) => (id === "virtual:practice" ? "\0practice" : undefined),
    load: (id) => (id === "\0practice" ? `export default ${JSON.stringify(withoutAnswers(getSets()))}` : undefined),
  }],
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
