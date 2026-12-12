import { defineConfig } from 'vite';
import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';

// Every demos/<shader>/index.html is its own entry, plus the root index.
const demos = readdirSync(resolve(import.meta.dirname, 'demos'), { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => [d.name, resolve(import.meta.dirname, 'demos', d.name, 'index.html')]);

export default defineConfig({
  base: './',
  server: { port: 5192, strictPort: true },
  build: {
    rollupOptions: {
      input: { main: resolve(import.meta.dirname, 'index.html'), ...Object.fromEntries(demos) },
    },
  },
});
