import { defineConfig, devices } from "@playwright/test";

const databaseUrl = process.env.E2E_DATABASE_URL;
if (!databaseUrl || new URL(databaseUrl).pathname !== "/ritmo_e2e") {
  throw new Error(
    "Configure E2E_DATABASE_URL para um banco exclusivo chamado ritmo_e2e.",
  );
}

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: "http://localhost:5174", trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command: "cd ../backend && bun index.ts",
      url: "http://localhost:3101/api/auth/ok",
      reuseExistingServer: false,
      env: {
        DATABASE_URL: databaseUrl,
        PORT: "3101",
        BETTER_AUTH_URL: "http://localhost:3101",
        BETTER_AUTH_SECRET: "ritmo-e2e-local-secret-only-123456789",
        TRUSTED_ORIGINS: "http://localhost:5174,http://localhost:3101",
        GOOGLE_CLIENT_ID: "",
        GOOGLE_CLIENT_SECRET: "",
        RESEND_API_KEY: "",
        EMAIL_FROM: "",
        SMTP_HOST: "127.0.0.1",
        SMTP_PORT: "1025",
        SMTP_SECURE: "false",
        SMTP_USER: "",
        SMTP_PASSWORD: "",
      },
    },
    {
      command: "bun run dev -- --port 5174 --bypass-lock",
      url: "http://localhost:5174",
      reuseExistingServer: false,
      env: { VITE_API_TARGET: "http://localhost:3101" },
    },
  ],
});
