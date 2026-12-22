/*
 * Safety net, placed inline at the top of every page (see vite.config.ts):
 * when a script or style of the app cannot be loaded, the files stored on the
 * device are damaged. Remove them and load the page once more from the
 * internet. The level and choices of the student (localStorage) stay.
 */
window.addEventListener('error', async (event) => {
  const tag = event.target && event.target.tagName;
  if (tag !== 'SCRIPT' && tag !== 'LINK') return;
  try {
    // Offline there is nothing better to load; and never try twice in a row.
    if (!navigator.onLine || Date.now() - Number(sessionStorage.getItem('wiskunde-herstel')) < 60000) return;
    sessionStorage.setItem('wiskunde-herstel', String(Date.now()));
    for (const registration of await navigator.serviceWorker.getRegistrations()) await registration.unregister();
    for (const key of await caches.keys()) if (key.startsWith('wiskunde-trainer-')) await caches.delete(key);
    location.reload();
  } catch {
    // No storage or service worker available: leave the page as it is.
  }
}, true);
