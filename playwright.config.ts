import { defineConfig, devices } from '@playwright/test';
import { THEME } from './constants/appearance.ts';
import { TIMEOUTS } from './constants/timeouts.ts';

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  workers: 1,
  timeout: TIMEOUTS.TEST,
  expect: { timeout: TIMEOUTS.ASSERTION },
  reporter: [['list', { printSteps: true }], ['html', { open: 'never' }]],
  use: {
    headless: true,
    locale: 'en-GB',
    timezoneId: 'Europe/London',
    actionTimeout: TIMEOUTS.ACTION,
    navigationTimeout: TIMEOUTS.NAVIGATION,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'mobile-chrome',
      testMatch: '**/analytics/*.spec.ts',
      use: { ...devices['Pixel 7'], channel: 'chrome' },
    },
    {
      name: 'desktop-chrome',
      testMatch: '**/appearance/*.spec.ts',
      use: { ...devices['Desktop Chrome'], channel: 'chrome', colorScheme: THEME.DARK },
    },
    {
      name: 'narrow-firefox',
      testMatch: '**/analytics/*.spec.ts',
      use: { ...devices['Desktop Firefox'], viewport: devices['Pixel 7'].viewport },
    },
    {
      name: 'desktop-firefox',
      testMatch: '**/appearance/*.spec.ts',
      use: { ...devices['Desktop Firefox'], colorScheme: THEME.DARK },
    },
    {
      name: 'mobile-webkit',
      testMatch: '**/analytics/*.spec.ts',
      use: { ...devices['iPhone 13'] },
    },
    {
      name: 'desktop-webkit',
      testMatch: '**/appearance/*.spec.ts',
      use: { ...devices['Desktop Safari'], colorScheme: THEME.DARK },
    },
  ],
});
