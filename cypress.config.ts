import { defineConfig } from "cypress";

export default defineConfig({
  e2e: {
    baseUrl: "http://localhost:5173", // Vite default
    supportFile: "cypress/support/e2e.ts",
    viewportWidth: 1280,
    viewportHeight: 720,
    // Stats settle in steps after an import or a character switch, which can
    // take longer than the default 4s on a busy machine.
    defaultCommandTimeout: 10000,
  },
});
