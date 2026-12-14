import { defineConfig, devices, type PlaywrightTestConfig } from '@playwright/test'

/**
 * CSS viewports from the mobile audit (MUD-151). Playwright's named devices
 * shrink the layout viewport for browser chrome (iPhone 12 is 390×664, Pixel 7
 * is 412×839), so these projects pin the requested size and only borrow the
 * device's touch, mobile, and user-agent flags.
 */
const MOBILE_VIEWPORTS = [
  { width: 320, height: 568, device: 'iPhone SE' },
  { width: 375, height: 812, device: 'iPhone X' },
  { width: 390, height: 844, device: 'iPhone 12' },
  { width: 412, height: 915, device: 'Pixel 7' },
  { width: 768, height: 1024, device: 'iPad Mini' },
] as const

type MobileBrowser = 'chromium' | 'webkit'

function mobileProject(browserName: MobileBrowser, width: number, height: number, deviceName: string) {
  const device = devices[deviceName]
  return {
    name: `${browserName}-${width}x${height}`,
    testMatch: /mobile\.spec\.ts/,
    use: {
      ...device,
      browserName,
      viewport: { width, height },
      screen: { width, height },
    },
  }
}

const mobileProjects = (['chromium', 'webkit'] as const).flatMap((browserName) =>
  MOBILE_VIEWPORTS.map(({ width, height, device }) => mobileProject(browserName, width, height, device)),
)

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      testIgnore: /mobile\.spec\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
    ...mobileProjects,
  ],
  webServer: {
    command: 'npx vite preview --host 127.0.0.1 --port 4173',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
  },
} satisfies PlaywrightTestConfig)
