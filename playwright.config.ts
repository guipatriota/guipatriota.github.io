import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://localhost:4321';

// Os testes rodam contra o site já construído (`npm run build` antes).
export default defineConfig({
  testDir: 'tests/e2e',
  reporter: 'list',
  use: { baseURL },
  webServer: {
    command: 'npm run preview',
    url: baseURL,
    reuseExistingServer: true,
  },
  projects: [{ name: 'celular', use: { ...devices['Pixel 7'] } }],
});
