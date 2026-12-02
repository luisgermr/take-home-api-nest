import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    projects: [
      { extends: true, test: { name: 'unit', include: ['src/**/*.spec.ts'] } },
      // Needs Docker (Testcontainers PostgreSQL).
      { extends: true, test: { name: 'integration', include: ['test/**/*.e2e-spec.ts'] } },
    ],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/main.ts', 'src/database/**', 'src/**/*.spec.ts'],
      reporter: ['text-summary', 'lcov'],
    },
  },
});
