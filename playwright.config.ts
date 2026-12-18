import { defineConfig } from "@playwright/test";
import { API_REPO, DATABASE_URL, TEAM_PASSWORD } from "./e2e/settings";

/**
 * Browser tests. They start the API and this app themselves, on their own
 * ports and their own database, so they never touch your development data.
 *
 * Needs: the API repo next to this one with its Docker services running
 * (`pnpm infra:up`), and Google Chrome. Stop `pnpm dev` first: Next.js allows
 * one dev server per folder.
 */
const WEB = "http://localhost:3100";
const API = "http://localhost:4100";
const SECRET = "browser-tests-only-secret";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: "list",
  // The dev server compiles a page the first time it is opened.
  timeout: 60_000,
  expect: { timeout: 15_000 },
  use: {
    baseURL: WEB,
    channel: "chrome",
    locale: "en-GB",
    timezoneId: "Africa/Kigali",
    trace: "retain-on-failure",
  },
  webServer: [
    {
      command: "pnpm prisma:deploy && pnpm db:seed && pnpm build && pnpm start:prod",
      cwd: API_REPO,
      url: `${API}/health`,
      timeout: 120_000,
      env: {
        NODE_ENV: "test",
        PORT: "4100",
        APP_URL: WEB,
        API_URL: API,
        DATABASE_URL,
        SEED_PASSWORD: TEAM_PASSWORD,
        REDIS_URL: process.env.REDIS_URL ?? "redis://localhost:6379",
        AUTH_SECRET: SECRET,
        ALLOWED_EMAIL_DOMAIN: "growrwanda.com",
      },
    },
    {
      command: "pnpm dev --port 3100",
      url: `${WEB}/sign-in`,
      timeout: 120_000,
      env: {
        NEXT_PUBLIC_API_URL: API,
        AUTH_URL: WEB,
        AUTH_SECRET: SECRET,
      },
    },
  ],
});
