import { expect, it } from 'vitest';
import { offlineAssets } from './offline-files';

it('keeps only our own built files, not what Cloudflare adds to the build', () => {
  const bundle = ['wrangler.json', '.assetsignore', 'index.html', 'assets/main-a.js', 'assets/main-a.js.map', 'assets/font-b.woff2'];
  expect(offlineAssets(bundle)).toEqual(['/assets/font-b.woff2', '/assets/main-a.js']);
});
