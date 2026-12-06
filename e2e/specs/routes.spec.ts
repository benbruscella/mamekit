// The app's addresses: a section is /app/<section>/, a machine is
// /app/<section>/<game>/, and the addresses from before them still arrive.
//
// Needs a generated app but no ROMs: nothing here boots a machine.

import { expect, test } from '@playwright/test';

test.describe('routes', () => {
  const current = (section: string) => `[data-top-bar] [data-tab="${section}"][aria-current="page"]`;

  test('the bare app takes the first section\'s address', async ({ page }) => {
    await page.goto('/app/');
    await expect(page).toHaveURL(/\/app\/arcade\/$/);
    await expect(page.locator(current('arcade'))).toBeVisible();
  });

  test('a section is a route, and Back returns to the one before', async ({ page }) => {
    await page.goto('/app/arcade');
    await expect(page).toHaveURL(/\/app\/arcade\/$/);
    await page.locator('[data-top-bar] [data-tab="consoles"]').click();
    await expect(page).toHaveURL(/\/app\/consoles\/$/);
    await page.locator('[data-top-bar] [data-tab="computers"]').click();
    await expect(page).toHaveURL(/\/app\/computers\/$/);
    await page.reload();
    await expect(page.locator(current('computers'))).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(/\/app\/consoles\/$/);
    await expect(page.locator(current('consoles'))).toBeVisible();
  });

  test('a machine sits under its section', async ({ page }) => {
    await page.goto('/app/consoles/nes/');
    await page.locator('[data-room]').waitFor({ state: 'visible' });
    await page.locator('[data-top-bar] [data-tab="consoles"]').click();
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
