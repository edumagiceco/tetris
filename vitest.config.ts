import { defineConfig } from 'vitest/config';
import { resolve } from 'path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/renderer/game/**/*.ts'],
      exclude: ['src/main/**', 'src/renderer/render/**']
    }
  },
  resolve: {
    alias: {
      '@game': resolve(__dirname, 'src/renderer/game'),
      '@shared': resolve(__dirname, 'src/shared'),
      '@renderer': resolve(__dirname, 'src/renderer')
    }
  }
});
