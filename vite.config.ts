import { defineConfig, type Plugin } from 'vitest/config';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { nl } from './src/i18n/nl';

const root = import.meta.dirname;

/** Pages that work offline, by their clean address (Cloudflare drops ".html"). */
const OFFLINE_PAGES = ['/', '/oefenen'];
/** Files from public/ that work offline. */
const OFFLINE_PUBLIC = [
  '/manifest.webmanifest',
  '/icons/icon.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/apple-touch-icon.png',
];

/**
 * Writes sw.js (the service worker) with the list of all built files and a
 * version based on their contents, so every new deploy updates the app on
 * the device. Only in the production build.
 */
function serviceWorker(): Plugin {
  return {
    name: 'wiskunde-service-worker',
    // After Vite has made the pages, so a change in only a page is a new version too.
    enforce: 'post',
    apply: 'build',
    generateBundle(_options, bundle) {
      const assets = Object.keys(bundle)
        .filter((name) => !name.endsWith('.html') && !name.endsWith('.map'))
        .map((name) => `/${name}`);
      const files = [...OFFLINE_PAGES, ...OFFLINE_PUBLIC, ...assets.sort()];
      const hash = createHash('sha256');
      for (const name of Object.keys(bundle).sort()) {
        const item = bundle[name];
        hash.update(name);
        hash.update(item.type === 'chunk' ? item.code : item.source);
      }
      for (const file of OFFLINE_PUBLIC) hash.update(readFileSync(resolve(root, 'public', file.slice(1))));
      const template = readFileSync(resolve(root, 'src/pwa/service-worker.template.js'), 'utf8');
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: template
          .replace('__VERSION__', hash.digest('hex').slice(0, 12))
          .replace('__FILES__', JSON.stringify(files, null, 2)),
      });
    },
  };
}

/** Fills in the texts of the pages from the language file: "{{home.lead}}" -> nl.home.lead. */
function pageTexts(): Plugin {
  return {
    name: 'wiskunde-page-texts',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) =>
        html.replace(/\{\{([\w.]+)\}\}/g, (_match, path: string) => {
          const text = path.split('.').reduce<unknown>((node, key) => (node as Record<string, unknown> | undefined)?.[key], nl);
          if (typeof text !== 'string') throw new Error(`Text ${path} is missing in the language file`);
          return text;
        }),
    },
  };
}

/** Puts src/pwa/recover.js inline at the top of the student pages. */
function recovery(): Plugin {
  return {
    name: 'wiskunde-recovery',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      // After the charset, which has to be in the first 1024 bytes.
      handler: (html) => {
        const charset = '<meta charset="utf-8">';
        if (!html.includes(charset)) throw new Error('No charset found to place the recovery script after');
        const script = readFileSync(resolve(root, 'src/pwa/recover.js'), 'utf8');
        return html.replace(charset, () => `${charset}\n<script>\n${script}</script>`);
      },
    },
  };
}

// Multi-page build: the start screen, the practice screen and a preview
// page for the teacher to inspect generated exercises.
export default defineConfig({
  plugins: [pageTexts(), recovery(), serviceWorker()],
  build: {
    rolldownOptions: {
      input: {
        main: resolve(root, 'index.html'),
        practice: resolve(root, 'oefenen.html'),
        pythagorasPreview: resolve(root, 'dev/pythagoras.html'),
      },
    },
  },
  test: {
    include: ['src/**/*.test.ts'],
  },
});
