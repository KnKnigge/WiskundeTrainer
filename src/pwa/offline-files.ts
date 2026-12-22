/**
 * The built files the service worker keeps on the device: only the scripts,
 * styles and fonts in "assets". Cloudflare adds files of its own to the build
 * (wrangler.json, .assetsignore) but does not serve them. In the list they
 * would make every installation of the offline version fail.
 */
export function offlineAssets(bundleNames: string[]): string[] {
  return bundleNames
    .filter((name) => name.startsWith('assets/') && !name.endsWith('.map'))
    .map((name) => `/${name}`)
    .sort();
}
