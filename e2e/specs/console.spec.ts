// The console room, as a visitor meets it.
//
// A console has no romset of its own, so it cannot hold a Node acceptance
// contract the way an arcade machine does — its software arrives on cartridges
// the visitor supplies. That makes this the only place the machine is checked
// end to end, which is exactly how issue #53 came to drop it: the target left
// the build and nothing went red.
//
// What is asserted (issues #85 and #330):
//   1. the boot menu offers a CONSOLES tab and the machine is on that shelf;
//   2. the shelf lists titles, not dumps: every title on the generated shelf
//      index has art, a search finds it, and its other versions sit under it;
//   3. typing in the search box only searches, the room's address carries the
//      visitor's place, and closing a title's panel loses nothing;
//   4. playing a title really does fetch a dump and boot it (network-gated,
//      like the arcade rom-search spec — it downloads real cartridges).

import { expect, test } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { repoRoot } from '../support/contracts.ts';
import { watchFaults } from '../support/game.ts';

const MACHINE = 'nes';
const machineDir = join(repoRoot, 'dist/games/consoles', MACHINE);

interface ShelfVersion { name: string; description: string; check?: string; file?: string }
interface ShelfTitle { name: string; title: string; versions: ShelfVersion[]; art?: { cart?: string; sticker?: string } }
interface MachineConfig { shelves?: { list: string; url: string; titles: number }[] }

const generated = existsSync(join(machineDir, 'config.json'));
const config: MachineConfig = generated
  ? JSON.parse(readFileSync(join(machineDir, 'config.json'), 'utf8'))
  : {};
/** The shelf as the generator wrote it: every title of MAME's list. */
const listing = config.shelves?.[0];
const shelf: { titles: ShelfTitle[] } = listing && existsSync(join(machineDir, listing.url))
  ? JSON.parse(readFileSync(join(machineDir, listing.url), 'utf8'))
  : { titles: [] };

test.describe('console room', () => {
  test.skip(!generated, `generate the console first: node bin/mamekit.js ${MACHINE}`);

  test('is on the boot menu behind a CONSOLES tab', async ({ page }) => {
    const faults = watchFaults(page);
    await page.goto('/app/');

    // Issue #53 removed the only console and the tab bar went with it, because
    // it is derived from what the manifest actually holds (menuTabs). Its
    // return is therefore the honest signal that the target is built again.
    const consoles = page.locator('[data-tab="consoles"]');
    await expect(consoles).toBeVisible();
    await expect(page.locator('[data-tab="arcade"]')).toBeVisible();

    await consoles.click();
    // Console tiles carry the cart-count badge; an arcade tile never does.
    await expect(page.locator(`[data-cart-badge="${MACHINE}"]`)).toBeVisible();
    expect(faults.errors).toEqual([]);
  });

  test('lists the software list\'s titles with art, their versions beneath them', async ({ page }) => {
    const faults = watchFaults(page);
    await page.goto(`/app/consoles/${MACHINE}/`);
    await page.locator('[data-room]').waitFor({ state: 'visible' });
    const search = page.locator('[data-shelf-search]');

    expect(shelf.titles.length, 'no title is on the shelf').toBeGreaterThan(0);
    expect(listing!.titles).toBe(shelf.titles.length);
    // Art is a title's own or absent, never a gate: a multicart nobody boxed
    // is drawn with its label. `node tools/cart-art.ts --check` lists the gaps.
    const bare = shelf.titles.find(title => !title.art);
    if (bare) {
      await search.fill(bare.name);
      const drawn = page.locator(`[data-shelf-title="${bare.name}"]`);
      await expect(drawn.locator('svg').first()).toBeVisible();
      await expect(drawn.locator('img')).toHaveCount(0);
      await search.fill('');
    }
    await expect(page.locator('[data-shelf-count]')).toContainText(shelf.titles.length.toLocaleString());

    // Every set of MAME's list is on the shelf, checked or not.
    const catalog: { entries: unknown[] } = JSON.parse(readFileSync(join(machineDir, 'softlist.json'), 'utf8'));
    expect(shelf.titles.reduce((sum, title) => sum + title.versions.length, 0)).toBe(catalog.entries.length);

    // Titles, not dumps: a family is one tile however many versions it has.
    const family = shelf.titles.find(title => title.versions.length > 1 && title.art && title.versions[0]!.file)
      ?? shelf.titles.find(title => title.versions.length > 1 && title.art);
    expect(family, 'no title on the shelf has a second version').toBeTruthy();
    await search.fill(family!.title);
    const tile = page.locator(`[data-shelf-title="${family!.name}"]`);
    await expect(tile).toHaveCount(1);
    await expect(tile.locator('img')).toBeVisible();
    await expect(tile.locator('[data-versions]')).toContainText(`+${family!.versions.length - 1}`);
    for (const version of family!.versions.slice(1)) {
      await expect(page.locator(`[data-shelf-title="${version.name}"]`), 'a version is not a tile of its own').toHaveCount(0);
    }
    // The versions sit under the title, each playable, the default first.
    await tile.locator('[data-versions]').click();
    const panel = page.locator(`[data-title-panel="${family!.name}"]`);
    await expect(panel.locator('[data-version]')).toHaveCount(family!.versions.length);
    await expect(panel.locator('[data-version]').first()).toHaveAttribute('data-version', family!.versions[0]!.name);
    if (family!.versions[0]!.file) await expect(panel.locator('[data-version] [data-play-version]').first()).toBeEnabled();
    // A title has a stable address, and it opens the title.
    await expect.poll(() => page.url()).toContain(`title=${family!.name}`);
    const address = page.url();
    await page.keyboard.press('Escape');
    await expect(panel).toHaveCount(0);
    await page.goto(address);
    await expect(page.locator(`[data-title-panel="${family!.name}"]`)).toBeVisible();
    await page.keyboard.press('Escape');

    // Search finds a title through a clone's short name, and says which.
    const clone = family!.versions.find(version => version.name !== family!.name)!;
    await page.locator('[data-shelf-search]').fill(clone.name);
    await expect(page.locator(`[data-shelf-title="${family!.name}"]`)).toBeVisible();
    expect(faults.errors).toEqual([]);
  });

  // Issue #330: `i` and `e` were shortcuts on the window, so typing a title
  // with either letter opened a cartridge's details in the middle of a word.
  test('typing in the search box only searches', async ({ page }) => {
    const faults = watchFaults(page);
    await page.goto(`/app/consoles/${MACHINE}/`);
    await page.locator('[data-room]').waitFor({ state: 'visible' });
    await expect(page.locator('[data-shelf-title]').first()).toBeVisible();
    const search = page.locator('[data-shelf-search]');
    await search.click();
    await page.keyboard.type('ie zelda inside ', { delay: 20 });
    await expect(page.locator('[data-modal]')).toHaveCount(0);
    await expect(search).toHaveValue('ie zelda inside ');
    await expect(search).toBeFocused();
    // The search is part of the address, so a reload or a shared link keeps it.
    await search.fill('zelda');
    await expect.poll(() => page.url()).toContain('q=zelda');
    await page.reload();
    await expect(page.locator('[data-shelf-search]')).toHaveValue('zelda');
    await expect(page.locator('[data-shelf-title]').first()).toBeVisible();
    expect(faults.errors).toEqual([]);
  });

  // One bar on every page (#330): the room wears the menu's, and its tabs
  // lead back to the menu's shelves.
  test('wears the same top bar and side nav as the menu', async ({ page }) => {
    await page.goto('/app/');
    await expect(page.locator('[data-top-bar]')).toBeVisible();
    const menuNav = page.locator('[data-side-nav]');
    await expect(menuNav).toBeVisible();
    const tabs = await menuNav.locator('[data-tab]').allTextContents();
    await page.goto(`/app/consoles/${MACHINE}/`);
    await page.locator('[data-room]').waitFor({ state: 'visible' });
    await expect(page.locator('[data-top-bar]')).toBeVisible();
    const roomNav = page.locator('[data-side-nav]');
    expect(await roomNav.locator('[data-tab]').allTextContents()).toEqual(tabs);
    await expect(roomNav.locator('[data-tab="consoles"]')).toHaveAttribute('aria-current', 'page');
    await roomNav.locator('[data-tab="arcade"]').click();
    await expect(page.locator('[data-side-nav] [data-tab="arcade"]')).toHaveAttribute('aria-current', 'page');
  });

  // Issue #330: closing a machine put the visitor back at the top of the
  // menu. It comes back to the shelf, search and tile it was opened from.
  test('the menu comes back where it was left', async ({ page }) => {
    await page.goto('/app/consoles/');
    const badge = page.locator(`[data-cart-badge="${MACHINE}"]`);
    await expect(badge).toBeVisible();
    const search = page.locator('[data-top-bar] input');
    await search.fill('nintendo');
    await expect(badge).toBeVisible();
    // Opened from the keyboard: Down leaves the search box for the wall, and
    // the arrows walk it to the machine.
    await search.press('ArrowDown');
    for (let step = 0; step < 12 && await page.locator(`[data-selected="${MACHINE}"]`).count() === 0; step++) {
      await page.keyboard.press('ArrowRight');
    }
    await expect(page.locator(`[data-selected="${MACHINE}"]`)).toBeVisible();
    await page.keyboard.press('Enter');
    await page.locator('[data-room]').waitFor({ state: 'visible' });
    await page.locator('[data-side-nav] [data-tab="consoles"]').click();
    await expect(page.locator('[data-side-nav] [data-tab="consoles"]')).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('[data-top-bar] input')).toHaveValue('nintendo');
    await expect(page.locator(`[data-selected="${MACHINE}"]`)).toBeVisible();
  });

  // Off by default: it pulls real cartridge dumps over the network, the same
  // reason the arcade rom-search spec is opt-in.
  test('fetches a cartridge from the web and boots it', async ({ page }) => {
    test.skip(!process.env.MAMEKIT_E2E_ROMSEARCH,
      'set MAMEKIT_E2E_ROMSEARCH=1 to fetch a real cartridge');
    const faults = watchFaults(page);
    await page.goto(`/app/consoles/${MACHINE}/`);
    await page.locator('[data-room]').waitFor({ state: 'visible' });

    const title = shelf.titles.find(item => item.name === 'smb');
    expect(title, 'smb is not on the shelf any more').toBeTruthy();
    await page.locator('[data-shelf-search]').fill(title!.title);
    // One gesture: the tile plays the title's default version, fetching it first.
    await page.locator(`[data-shelf-title="${title!.name}"] [data-tile-cover]`).click();

    await page.waitForFunction(
      () => Boolean((window as unknown as { mamekit?: unknown }).mamekit),
      undefined,
      { timeout: 60_000 },
    );
    // A cartridge that boots but draws nothing is the state issue #85 found the
    // console in, so the assertion is on pixels, not on reaching the shell.
    const colours = await page.evaluate(async () => {
      const api = (window as unknown as { mamekit: { step(count: number): void } }).mamekit;
      api.step(400);
      const canvas = document.querySelector('[data-screen]') as HTMLCanvasElement;
      const pixels = canvas.getContext('2d')!
        .getImageData(0, 0, canvas.width, canvas.height).data;
      const seen = new Set<number>();
      for (let index = 0; index < pixels.length; index += 4) {
        seen.add((pixels[index]! << 16) | (pixels[index + 1]! << 8) | pixels[index + 2]!);
      }
      return seen.size;
    });
    expect(colours, 'the cartridge booted to a blank screen').toBeGreaterThan(4);
    expect(faults.errors).toEqual([]);
  });
});
