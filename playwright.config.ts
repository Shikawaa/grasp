import { defineConfig } from "@playwright/test";

const port = process.env.PLAYWRIGHT_PORT ?? "3100";
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  maxFailures: process.env.PLAYWRIGHT_MAX_FAILURES === "1" ? 1 : 0,
  workers: 1,
  reporter: "list",
  snapshotPathTemplate: "{testDir}/__snapshots__/darwin/{projectName}/{arg}{ext}",
  use: {
    baseURL,
    deviceScaleFactor: 1,
    headless: true,
    locale: "fr-FR",
    reducedMotion: "reduce",
  },
  projects: [
    {
      name: "chromium",
      testIgnore: /landing-webkit\.spec\.ts/,
      use: { browserName: "chromium" },
    },
    {
      name: "webkit-375",
      testMatch: /(?:landing-webkit|paper-guide|memory-journey|public-demo)\.spec\.ts/,
      use: {
        browserName: "webkit",
        viewport: { height: 812, width: 375 },
      },
    },
  ],
  webServer:
    process.env.PLAYWRIGHT_EXTERNAL_SERVER === "1"
      ? undefined
      : {
          command: `npm run build && npm run start -- --hostname 127.0.0.1 --port ${port}`,
          env: { GRASP_LOT6_PREVIEW: "1" },
          url: baseURL,
          reuseExistingServer: false,
          timeout: 120_000,
        },
});
