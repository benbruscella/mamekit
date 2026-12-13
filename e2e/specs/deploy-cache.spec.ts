// A deploy must not leave a visitor running two builds at once.
//
// The site is static and cached for ten minutes: a browser can hold a module
// from before a deploy and fetch its neighbour after it. That pairing shipped
// once (`this.frameRunner.baseDiffAttos is not a function`) and nothing here
// could see it, because every other check starts from an empty cache.
//
// Needs a generated app but no ROMs: nothing here boots a machine.

import { expect, test } from '@playwright/test';

test.describe('deploy cache', () => {
  // The import map only versions what goes through it. Whatever the browser
  // actually fetched as code is asked for here, so a module that reaches the
  // page some other way (a worker, a URL built by hand) fails by name.
  test('every module the browser loads carries its content hash', async ({ page }) => {
    const modules: string[] = [];
    page.on('request', request => {
      const url = new URL(request.url());
      if (request.resourceType() === 'script' || /\.js$/.test(url.pathname)) modules.push(url.pathname + url.search);
    });
    await page.goto('/app/consoles/coleco/');
    await page.locator('[data-room]').waitFor({ state: 'visible' });
    expect(modules.length).toBeGreaterThan(10);
    expect(modules.some(url => url.startsWith('/runtime/core/generated-frame.js?v='))).toBe(true);
    expect(modules.filter(url => !/\?v=[0-9a-f]{10}$/.test(url))).toEqual([]);
  });

  // A page from before a deploy: the site names another build than the page
  // does. It must load itself again before importing a machine, once.
  test('a page behind the site reloads before it loads a machine', async ({ page }) => {
    let documents = 0;
    page.on('request', request => { if (request.resourceType() === 'document') documents++; });
    await page.route('**/app/build.json', route =>
      route.fulfill({ contentType: 'application/json', body: '{"build":"another-build"}' }));
    await page.goto('/app/consoles/coleco/');
    await page.locator('[data-room]').waitFor({ state: 'visible' });
    expect(documents).toBe(2);
    expect(await page.evaluate(() => sessionStorage.getItem('mamekit-build-reloaded'))).toBe('another-build');
  });

  test('a current page is not reloaded', async ({ page }) => {
    let documents = 0;
    page.on('request', request => { if (request.resourceType() === 'document') documents++; });
    await page.goto('/app/consoles/coleco/');
    await page.locator('[data-room]').waitFor({ state: 'visible' });
    expect(documents).toBe(1);
    expect(await page.evaluate(() => sessionStorage.getItem('mamekit-build-reloaded'))).toBeNull();
  });
});
