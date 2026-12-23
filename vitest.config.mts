import { defineConfig } from "vitest/config";

export default defineConfig({ test: { include: ["tests/{unit,db}/**/*.test.ts"], testTimeout: 15_000, hookTimeout: 30_000 } });
