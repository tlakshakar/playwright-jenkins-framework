import { defineConfig, devices } from '@playwright/test';
import { TestConfig } from './src/config/TestConfig';

const config = TestConfig.getInstance();

export default defineConfig({
  timeout: 60_000,
  expect: { timeout: 10_000 },

  // Tests INSIDE one file run one after another (same worker).
  // Different files run in PARALLEL on different workers.
  // Reason: the Client app account has ONE shared cart, so the cart suite must not run its tests at the same time.
  fullyParallel: false,
  // workers: process.env.CI ? 2 : undefined,
  workers: process.env.WORKERS ? Number(process.env.WORKERS) : process.env.CI ? 2 : undefined,
  retries: process.env.CI ? 1 : 0,
  forbidOnly: !!process.env.CI,

  reporter: [
    ['list'], 
    ['html', { open: 'never' }], 
    ['junit', {
        outputFile:
            process.env.JUNIT_REPORT_PATH || 'test-results/junit.xml'
    }]
  ],

  use: {
    actionTimeout: 15_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    // Local run: visible browser. Docker and Jenkins set CI=true, so there it runs headless (no window).
    headless: !!process.env.CI, // playwright.config.ts uses it for: retries, forbidOnly and headless (no browser window)
  },

  projects: [
    {
      name: 'client-app',
      testDir: './tests/client',
      use: { ...devices['Desktop Chrome'], baseURL: config.clientBaseUrl },
    },
    {
      name: 'eventhub-app',
      testDir: './tests/eventhub',
      use: { ...devices['Desktop Chrome'], baseURL: config.eventHubBaseUrl },
    },
  ],
});
