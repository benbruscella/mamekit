// The app's addresses: a section is /app/<section>/, a machine is
// /app/<section>/<game>/, and the addresses from before them still arrive.
//
// Needs a generated app but no ROMs: nothing here boots a machine.

import { expect, test } from '@playwright/test';

test.describe('routes', () => {
  const current = (section: string) => `[data-side-nav] [data-tab="${section}"][aria-current="page"]`;

  test('the bare app takes the first section\'s address', async ({ page }) => {
    await page.goto('/app/');
    await expect(page).toHaveURL(/\/app\/arcade\/$/);
    await expect(page.locator(current('arcade'))).toBeVisible();
  });

  // The bare app has no <base>: taking a section's address must not move what
  // its relative links resolve against, or each tab nests under the last
  // (/app/arcade/consoles/consoles/coleco/).
  test('addresses stay under /app/ after the bare app takes a section', async ({ page }) => {
    await page.goto('/app/');
    await expect(page).toHaveURL(/\/app\/arcade\/$/);
    await page.locator('[data-side-nav] [data-tab="consoles"]').click();
    await page.locator('[data-side-nav] [data-tab="computers"]').click();
    await page.locator('[data-side-nav] [data-tab="consoles"]').click();
    await expect(page).toHaveURL(url => url.pathname === '/app/consoles/');
    // The tile moves under the pointer, so the click does not wait for it to settle.
    await page.locator('[data-cart-badge="coleco"]').click({ force: true });
    await expect(page).toHaveURL(url => url.pathname === '/app/consoles/coleco/');
    await page.locator('[data-room]').waitFor({ state: 'visible' });
  });

  test('a section is a route, and Back returns to the one before', async ({ page }) => {
    await page.goto('/app/arcade');
    await expect(page).toHaveURL(/\/app\/arcade\/$/);
    await page.locator('[data-side-nav] [data-tab="consoles"]').click();
    await expect(page).toHaveURL(/\/app\/consoles\/$/);
    await page.locator('[data-side-nav] [data-tab="computers"]').click();
    await expect(page).toHaveURL(/\/app\/computers\/$/);
    await page.reload();
    await expect(page.locator(current('computers'))).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(/\/app\/consoles\/$/);
    await expect(page.locator(current('consoles'))).toBeVisible();
  });

  test('the name in the bar leads to the home page', async ({ page }) => {
    await page.goto('/app/consoles/nes/');
    await page.locator('[data-top-bar] [data-home]').click();
    await expect(page).toHaveURL(url => url.pathname === '/');
  });

  // The menu and the rooms are one page (runtime/core/router.ts): moving
  // between them swaps the view without loading the document again.
  test('going between the menu and a room does not reload the page', async ({ page }) => {
    const faults: string[] = [];
    page.on('pageerror', error => faults.push(String(error)));
    await page.goto('/app/consoles/');
    await page.evaluate(() => { (window as unknown as { sameDocument?: boolean }).sameDocument = true; });
    const same = (): Promise<boolean> => page.evaluate(() => (window as unknown as { sameDocument?: boolean }).sameDocument === true);
    await page.locator('[data-cart-badge="coleco"]').click({ force: true });
    await page.locator('[data-room="coleco"]').waitFor({ state: 'visible' });
    await page.locator('[data-side-nav] [data-tab="computers"]').click();
    await expect(page).toHaveURL(url => url.pathname === '/app/computers/');
    await expect(page.locator(current('computers'))).toBeVisible();
    await expect(page.locator('[data-room]')).toHaveCount(0);
    await page.goBack();
    await page.locator('[data-room="coleco"]').waitFor({ state: 'visible' });
    // The room's shortcuts are the room's alone: gone with it, back with it.
    await page.keyboard.press('Escape');
    await expect(page).toHaveURL(url => url.pathname === '/app/consoles/');
    await expect(page.locator(current('consoles'))).toBeVisible();
    await expect(page.locator('[data-top-bar]')).toHaveCount(1);
    await expect(page.locator('[data-route-spinner]')).toHaveCount(0);
    expect(await same()).toBe(true);
    expect(faults).toEqual([]);
  });

  test('a machine sits under its section', async ({ page }) => {
    await page.goto('/app/consoles/nes/');
    await page.locator('[data-room]').waitFor({ state: 'visible' });
    await page.locator('[data-side-nav] [data-tab="consoles"]').click();
    await expect(page).toHaveURL(/\/app\/consoles\/$/);
  });

  test('addresses from before the sections still arrive', async ({ page }) => {
    await page.goto('/app/?tab=computers');
    await expect(page).toHaveURL(/\/app\/computers\/$/);
    await expect(page.locator(current('computers'))).toBeVisible();
    await page.goto('/app/g/nes/?qa=1#from-a-link');
    await expect(page).toHaveURL(/\/app\/consoles\/nes\/\?qa=1#from-a-link$/);
    await page.locator('[data-room]').waitFor({ state: 'visible' });
  });
});
