import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: './',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: {
      include: ['src/domain/**/*.ts'],
      exclude: ['**/*.test.ts', 'src/domain/types.ts'],
      thresholds: { lines: 90, branches: 90 },
    },
  },
});
