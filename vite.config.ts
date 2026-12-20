import { defineConfig } from 'vitest/config';
import { resolve } from 'node:path';

// Multi-page build: the start screen plus a preview page for the teacher
// to inspect generated exercises.
export default defineConfig({
  build: {
    rolldownOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        practice: resolve(import.meta.dirname, 'oefenen.html'),
        pythagorasPreview: resolve(import.meta.dirname, 'dev/pythagoras.html'),
      },
    },
  },
  test: {
    include: ['src/**/*.test.ts'],
  },
});
