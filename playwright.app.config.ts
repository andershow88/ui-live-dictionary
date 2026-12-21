import { defineConfig } from '@playwright/test'

/**
 * The desktop application (Electron), end to end. There is no web server: the application serves itself.
 * Without ULD_APP_EXECUTABLE the specs launch the unpackaged application from the project folder (`electron .`,
 * which needs `dist/` and `dist-desktop/` to be built); with it they launch the packaged one.
 * Every launch has a home of its own (tests/app/fixtures.ts) and the scripted assistant.
 */
export default defineConfig({
  testDir: './tests/app',
  timeout: 90_000,
  // Tests of a file run one after the other; the files run side by side.
  fullyParallel: false,
  workers: 3,
  retries: 0,
  reporter: [['list']],
  expect: { timeout: 10_000 },
})
