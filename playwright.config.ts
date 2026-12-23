import { defineConfig } from "@playwright/test";

// Needs the local database (npx supabase start) and a build (npm run build).
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  fullyParallel: true,
  use: { baseURL: "http://localhost:3000" },
  webServer: { command: "npm start", url: "http://localhost:3000/en", reuseExistingServer: true },
});
