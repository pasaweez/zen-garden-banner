import { defineConfig, devices } from '@playwright/test';

// CI gives the address of the container. Without it, the server runs here on the built files.
const image = process.env.E2E_URL;

export default defineConfig({
  testDir: './e2e',
  forbidOnly: Boolean(process.env.CI),
  use: {
    baseURL: image ?? 'http://127.0.0.1:4173',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'desktop',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
      },
    },
    { name: 'phone', use: devices['iPhone 14'] },
  ],
  webServer: [
    {
      command: 'node e2e/fake-github.mjs',
      port: 4174,
    },
    ...(image
      ? []
      : [
          {
            command: 'node ../../server.mjs',
            port: 4173,
            env: {
              PORT: '4173',
              GITHUB_TOKEN: 'fake',
              GITHUB_GRAPHQL_URL: 'http://127.0.0.1:4174/graphql',
            },
          },
        ]),
  ],
});
