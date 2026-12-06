// The software room, as a visitor meets it (issue #101).
//
// A computer's software arrives on several media, each a MAME software list
// of its own, so the room is one shelf per generated list rather than one
// cartridge catalogue. Like the console room, this is where the machine is
// checked end to end in the browser: the Node contract boots the board, but
// the shelves, the fetch and the mount are all app path.
//
// Three things are asserted:
//   1. the boot menu offers a COMPUTERS tab and the machine is on that shelf,
//      one box for all its regional versions, whose room offers each of them;
//   2. the room shows one tab per generated software list, the mountable one
//      first, and a verified title on it offers a working "⌕ Search";
//   3. that button really does fetch a set, shelve it and boot the machine
//      with the tape mounted (network-gated, like the console spec).

import { expect, test } from '@playwright/test';
import { existsSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { repoRoot } from '../support/contracts.ts';
import { watchFaults } from '../support/game.ts';

const MACHINE = process.env.MAMEKIT_E2E_COMPUTER ?? 'c64p';
const machineDir = join(repoRoot, 'dist/games/computers', MACHINE);

interface Shelf {
  list: string; kind: string; catalogUrl: string; mountable: boolean; entries: number; slots?: string[];
  extensions: string[]; imageDevice?: string;
  boot?: { delay: number; command: string; play?: boolean };
  /** a title's cover, by short name, where .data/artwork/carts/<list>/ has one */
  art?: Record<string, string>;
}
interface ShelfVersion { name: string; description: string; check?: string; file?: string }
interface ShelfTitle { name: string; title: string; versions: ShelfVersion[]; art?: { cart?: string; sticker?: string } }
interface Listing { list: string; kind: string; url: string; titles: number }
interface MachineConfig {
  software?: { dumpsKey: string; shelves: Shelf[] };
  /** the shelf indexes (#330): every title of each list */
  shelves?: Listing[];
  dipDefaults?: { config?: boolean }[];
}

const generated = existsSync(join(machineDir, 'config.json'));
const config: MachineConfig = generated
  ? JSON.parse(readFileSync(join(machineDir, 'config.json'), 'utf8'))
  : {};
const shelves = config.software?.shelves ?? [];
const mountable = shelves.find(shelf => shelf.mountable);

/** A list's shelf, as the generator wrote it for a machine version. */
function shelfIndex(list: string, game = MACHINE): ShelfTitle[] {
  const dir = join(repoRoot, 'dist/games/computers', game);
  if (!existsSync(join(dir, 'config.json'))) return [];
  const own: MachineConfig = JSON.parse(readFileSync(join(dir, 'config.json'), 'utf8'));
  const listing = own.shelves?.find(candidate => candidate.list === list);
  if (!listing || !existsSync(join(dir, listing.url))) return [];
  return (JSON.parse(readFileSync(join(dir, listing.url), 'utf8')) as { titles: ShelfTitle[] }).titles;
}

/** The first title on the mountable shelf, from the generated index. */
function firstListed(): ShelfTitle | undefined {
  return mountable ? shelfIndex(mountable.list)[0] : undefined;
}

/** The sets the local audit filed complete for a list, in its order (tools/rom-library.ts). */
function auditedSets(list: string): string[] {
  const family = join(repoRoot, '.data/roms', config.software!.dumpsKey);
  if (!existsSync(family)) return [];
  const names: string[] = [];
  for (const folder of readdirSync(family, { withFileTypes: true })) {
    const path = join(family, folder.name, '_manifest.json');
    if (!folder.isDirectory() || !existsSync(path)) continue;
    const manifest: { entries?: { list?: string; name?: string; parts?: { available?: boolean }[] }[] } =
      JSON.parse(readFileSync(path, 'utf8'));
    for (const entry of manifest.entries ?? []) {
      if (entry.list === list && entry.name && entry.parts?.length && entry.parts.every(part => part.available)) names.push(entry.name);
    }
  }
  return names;
}

/** A title of the medium the local dump tree holds, with the firmware it needs. */
function localTitle(kind: string): { shelf: Shelf; set: string; firmware: string[] } | undefined {
  const shelf = shelves.find(candidate => candidate.kind === kind && candidate.mountable && candidate.boot);
  if (!shelf) return undefined;
  const family = join(repoRoot, '.data/roms', config.software!.dumpsKey);
  const set = auditedSets(shelf.list).map(name => join(family, shelf.list, `${name}.zip`))
    .find(path => existsSync(path));
  const firmware = ['c64', ...(kind === 'floppy' ? ['c1541'] : [])]
    .map(name => join(family, 'bios', `${name}.zip`));
  return set && firmware.every(path => existsSync(path)) ? { shelf, set, firmware } : undefined;
}

interface ManifestEntry { game: string; kind?: string; cloneof?: string; preview?: boolean; supported?: boolean }

/** The machine's MAME parent and every regional version of it the build lists. */
function versionsOf(manifest: ManifestEntry[]): { family: string; versions: ManifestEntry[] } {
  const family = manifest.find(item => item.game === MACHINE)?.cloneof ?? MACHINE;
  return { family, versions: manifest.filter(item => item.kind === 'computer' && (item.cloneof ?? item.game) === family) };
}

/** A set one version's shelf holds and no other's: checked to run on that version alone. */
function regionOnlyTitle(versions: ManifestEntry[]): { list: string; title: ShelfTitle; set: string; version: string } | undefined {
  for (const listing of config.shelves ?? []) {
    const held = versions.map(version => ({ version: version.game, titles: shelfIndex(listing.list, version.game) }));
    const passed = (set: ShelfVersion): boolean => set.check === 'exact' || set.check === 'runs';
    for (const { version, titles } of held) {
      const others = new Set(held.filter(other => other.version !== version)
        .flatMap(other => other.titles.flatMap(title => title.versions.filter(passed).map(set => set.name))));
      for (const title of titles) {
        // the version the tile plays, so the tile itself carries the mark
        const set = title.versions[0]!;
        if (passed(set) && !others.has(set.name)) return { list: listing.list, title, set: set.name, version };
      }
    }
  }
  return undefined;
}

/** The text on a C64-style screen at $0400, which is where BASIC talks. */
async function screenText(page: import('@playwright/test').Page): Promise<string> {
  return page.evaluate(() => {
    const board = (window as unknown as { mamekit: { board: { bindings: { calls: Record<string, () => Uint8Array> } } } }).mamekit.board;
    const ram = board.bindings.calls['m_ram.pointer']!();
    return Array.from(ram.slice(0x400, 0x400 + 1000), value => {
      const code = value & 0x7f;
      return String.fromCharCode(code < 32 ? code + 64 : code);
    }).join('');
  });
}

/** Insert a set through the room's own picker, play it (on `region`, when given), and give the machine its firmware. */
async function playLocalSet(
  page: import('@playwright/test').Page, set: string, firmware: string[], region?: string, machine = MACHINE,
): Promise<void> {
  await page.goto(`/app/computers/${machine}/`);
  await page.locator('[data-room]').waitFor({ state: 'visible' });
  if (region) await page.locator(`[data-region-control] [data-region="${region}"]`).click();
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: /insert your own/i }).first().click();
  await (await chooser).setFiles(set);
  // A kept file is `data-owned`; one a list identifies also says which set (`data-owned-set`).
  const shelved = page.locator('[data-owned]').first();
  await expect(shelved).toBeVisible({ timeout: 30_000 });
  await shelved.locator('[data-play]').click();
  await page.locator('[data-dropzone]').waitFor({ state: 'visible' });
  const firmwareChooser = page.waitForEvent('filechooser');
  await page.locator('[data-overlay]').click();
  await (await firmwareChooser).setFiles(firmware);
  await page.waitForFunction(() => Boolean((window as unknown as { mamekit?: unknown }).mamekit), undefined, { timeout: 60_000 });
}

test.describe('software room', () => {
  test.skip(!generated, `generate the computer first: node bin/mamekit.js ${MACHINE}`);

  test('is on the boot menu behind a COMPUTERS tab, one box for every regional version', async ({ page }) => {
    const faults = watchFaults(page);
    const { family, versions } = versionsOf(await (await page.request.get('/games.json')).json());
    await page.goto('/app/');
    const computers = page.locator('[data-tab="computers"]');
    await expect(computers).toBeVisible();
    await computers.click();
    await expect(page.locator(`[data-cart-badge="${family}"]`)).toBeVisible();
    for (const version of versions.filter(item => item.game !== family)) {
      await expect(page.locator(`[data-cart-badge="${version.game}"]`)).toHaveCount(0);
    }
    expect(faults.errors).toEqual([]);
  });

  // One Commodore 64 (issue #161): the region is chosen in the room. Auto
  // plays each title on the version its software list lets it through to,
  // and a title only one version lists says which.
  test('one room offers every regional version and marks what only one plays', async ({ page }) => {
    const faults = watchFaults(page);
    const { family, versions } = versionsOf(await (await page.request.get('/games.json')).json());
    test.skip(versions.length < 2, 'the machine has no other regional version');
    await page.goto(`/app/computers/${family}/`);
    await page.locator('[data-room]').waitFor({ state: 'visible' });
    const control = page.locator('[data-region-control]');
    await expect(control.locator('[data-region="auto"]')).toHaveAttribute('aria-pressed', 'true');
    for (const version of versions) await expect(control.locator(`[data-region="${version.game}"]`)).toBeVisible();

    // A set checked on one version alone says so where its versions are listed.
    const only = regionOnlyTitle(versions);
    if (only) {
      await page.locator(`[data-media-tab="${only.list}"]`).click();
      await page.locator('[data-shelf-search]').fill(only.set);
      await expect(page.locator(`[data-shelf-title="${only.title.name}"] [data-region-only="${only.version}"]`)).toBeVisible();
      await page.locator('[data-shelf-search]').fill('');
    }

    // The choice is remembered for the machine.
    await control.locator(`[data-region="${MACHINE}"]`).click();
    await page.reload();
    await expect(page.locator(`[data-region-control] [data-region="${MACHINE}"]`)).toHaveAttribute('aria-pressed', 'true');
    expect(faults.errors).toEqual([]);
  });

  test('offers one shelf per software list, of every title in it', async ({ page }) => {
    const listings = config.shelves ?? [];
    test.skip(!listings.length, 'the machine declares no software list this tree holds');
    const faults = watchFaults(page);
    await page.goto(`/app/computers/${MACHINE}/`);
    await page.locator('[data-room]').waitFor({ state: 'visible' });
    // The same top bar as the menu and a console's room, COMPUTERS lit.
    await expect(page.locator('[data-side-nav] [data-tab="computers"]')).toHaveAttribute('aria-current', 'page');
    if (listings.length > 1) {
      for (const listing of listings) await expect(page.locator(`[data-media-tab="${listing.list}"]`)).toBeVisible();
    }
    const listed = listings.find(listing => listing.titles > 0);
    test.skip(!listed, 'every list is empty');
    await page.locator(`[data-media-tab="${listed!.list}"]`).click();
    await expect(page.locator(`[data-media-tab="${listed!.list}"]`)).toHaveAttribute('aria-selected', 'true');
    const title = shelfIndex(listed!.list)[0]!;
    await page.locator('[data-shelf-search]').fill(title.title);
    const tile = page.locator(`[data-shelf-title="${title.name}"]`);
    await expect(tile).toBeVisible();
    await expect(tile.locator('[data-tile-cover]')).toBeVisible();
    // A list with no titles says so.
    const empty = listings.find(listing => listing.titles === 0);
    if (empty) {
      await page.locator('[data-shelf-search]').fill('');
      await page.locator(`[data-media-tab="${empty.list}"]`).click();
      await expect(page.locator('[data-shelf-empty]')).toBeVisible();
      await expect(page.locator('[data-shelf-title]')).toHaveCount(0);
    }
    expect(faults.errors).toEqual([]);
  });

  // A title whose shelf has a cover (artwork/carts/<list>/<name>.webp, from a
  // cover archive filed by `make import`) shows it over its drawn medium.
  test('a title with a cover shows the cover in place of its medium', async ({ page }) => {
    const covered = (config.shelves ?? []).flatMap(listing =>
      shelfIndex(listing.list).filter(title => title.art?.cart).map(title => ({ list: listing.list, title })))[0];
    test.skip(!covered, 'no title on a shelf has a cover (.data is not in this checkout, or nothing is checked)');
    const faults = watchFaults(page);
    await page.goto(`/app/computers/${MACHINE}/`);
    await page.locator('[data-room]').waitFor({ state: 'visible' });
    if ((config.shelves ?? []).length > 1) await page.locator(`[data-media-tab="${covered!.list}"]`).click();
    await page.locator('[data-shelf-search]').fill(covered!.title.title);
    const cover = page.locator(`[data-shelf-title="${covered!.title.name}"] img[data-cover]`).first();
    await expect(cover).toBeVisible();
    await expect.poll(() => cover.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    expect(await cover.getAttribute('src')).toContain(`carts/${covered!.list}/${covered!.title.art!.cart}`);
    expect(faults.errors).toEqual([]);
  });

  // The room says which firmware this browser keeps before anything boots,
  // and what a missing set costs: the drive ROM only stops the disks.
  test('says which firmware is missing and keeps what is added', async ({ page }) => {
    const family = join(repoRoot, '.data/roms', config.software?.dumpsKey ?? 'computers/c64', 'bios');
    const main = join(family, 'c64.zip');
    test.skip(!existsSync(main), 'no local c64.zip under .data/roms');
    const faults = watchFaults(page);
    await page.goto(`/app/computers/${MACHINE}/`);
    const bar = page.locator('[data-firmware-status]');
    await expect(bar).toBeVisible();
    await expect(bar.locator('[data-firmware="c64"]')).toHaveAttribute('data-kept', 'false');
    await expect(bar.locator('[data-firmware="c1541"]')).toContainText(/disks need it/);
    const chooser = page.waitForEvent('filechooser');
    await bar.locator('[data-firmware-add]').click();
    await (await chooser).setFiles(main);
    await expect(bar.locator('[data-firmware="c64"]')).toHaveAttribute('data-kept', 'true');
    await expect(bar.locator('[data-firmware="c1541"]')).toHaveAttribute('data-kept', 'false');
    expect(faults.errors).toEqual([]);
  });

  // A tape title keeps a set with no c1541.zip on purpose. That is no outdated
  // set (issue #232): a disk title asks for the drive alone, and the firmware
  // the tape title kept is still there.
  test('firmware kept by a tape title is not cleared by a disk title', async ({ page }) => {
    const tape = localTitle('cassette');
    const disk = localTitle('floppy');
    test.skip(!tape || !disk, 'no local tape and disk sets with firmware under .data/roms');
    await playLocalSet(page, tape!.set, tape!.firmware);
    const game = await page.evaluate(() => (window as unknown as { mamekit: { config: { game: string } } }).mamekit.config.game);
    // As a set kept before requirements were recorded, the case that is graded.
    await page.evaluate(async (name: string) => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const open = indexedDB.open('mamekit-roms');
        open.onsuccess = () => resolve(open.result);
        open.onerror = () => reject(open.error);
      });
      const store = db.transaction('roms', 'readwrite').objectStore('roms');
      const record = await new Promise<Record<string, unknown>>(resolve => {
        const get = store.get(name);
        get.onsuccess = () => resolve(get.result);
      });
      delete record.requires;
      await new Promise(resolve => { store.put(record).onsuccess = resolve; });
      db.close();
    }, game);
    // By hand: the shelf now holds the tape too, and playLocalSet plays its first set.
    await page.goto(`/app/computers/${MACHINE}/`);
    await page.locator('[data-room]').waitFor({ state: 'visible' });
    const owned = page.locator('[data-owned-set]');
    await expect(owned).toHaveCount(1, { timeout: 30_000 });
    const tapeId = await owned.getAttribute('data-owned-set');
    const chooser = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: /insert your own/i }).first().click();
    await (await chooser).setFiles(disk!.set);
    await expect(owned).toHaveCount(2, { timeout: 30_000 });
    await page.locator(`[data-owned-set]:not([data-owned-set="${tapeId}"])`).locator('[data-play]').click();
    await page.locator('[data-dropzone]').waitFor({ state: 'visible' });
    await expect(page.locator('[data-zone-note]')).toContainText('c1541.zip');
    await expect(page.locator('[data-zone-note]')).toContainText('this browser already keeps the rest');
    // A corner: the kept set's verdict has the chip list open in the middle.
    const firmwareChooser = page.waitForEvent('filechooser');
    await page.locator('[data-overlay]').click({ position: { x: 4, y: 4 } });
    await (await firmwareChooser).setFiles(disk!.firmware.filter(path => path.includes('c1541')));
    await page.waitForFunction(() => Boolean((window as unknown as { mamekit?: unknown }).mamekit), undefined, { timeout: 60_000 });
    expect(await page.evaluate(() => (window as unknown as { mamekit: { config: { game: string } } }).mamekit.config.game)).toBe(game);
  });

  // One-click play (issue #161): Play on a title starts it. The machine types
  // its shelf's command through MAME's natural keyboard once it is up, a tape
  // has PLAY pressed when that is typed, and the load runs warped.
  test('a tape title starts itself and warps through its load', async ({ page }) => {
    const local = localTitle('cassette');
    test.skip(!local, 'no local tape set and firmware under .data/roms');
    const faults = watchFaults(page);
    await playLocalSet(page, local!.set, local!.firmware);
    await page.waitForFunction(() => {
      const tape = (window as unknown as { mamekit: { board: { media(): { playing(): boolean; motorOn(): boolean }[] } } })
        .mamekit.board.media()[0]!;
      return tape.playing() && tape.motorOn();
    }, undefined, { timeout: 60_000 });
    const screen = await screenText(page);
    expect(screen).toContain('LOAD');
    expect(screen).toMatch(/PRESS PLAY ON TAPE|SEARCHING|FOUND|LOADING/);
    // The readout says the machine chose to fast-forward, and why.
    await expect(page.getByText(/· loading/).first()).toBeVisible({ timeout: 10_000 });
    // An untagged tape on Auto plays on the accepted version whose shelves
    // hold the most titles (machine-versions.ts).
    const { versions } = versionsOf(await (await page.request.get('/games.json')).json());
    const titlesOf = (game: string): number => {
      const path = join(repoRoot, 'dist/games/computers', game, 'config.json');
      const shelvesOf: Shelf[] = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')).software?.shelves ?? [] : [];
      return shelvesOf.reduce((sum, shelf) => sum + shelf.entries, 0);
    };
    const ready = versions.filter(version => version.supported !== false && !version.preview);
    const accepted = (ready.length ? ready : versions)
      .reduce((best, version) => titlesOf(version.game) > titlesOf(best.game) ? version : best).game;
    expect(await page.evaluate(() => (window as unknown as { mamekit: { config: { game: string } } }).mamekit.config.game)).toBe(accepted);
    expect(faults.errors.filter(error => !/404/.test(error))).toEqual([]);
  });

  test('a region picked in the room boots that version', async ({ page }) => {
    const local = localTitle('cassette');
    test.skip(!local, 'no local tape set and firmware under .data/roms');
    const { versions } = versionsOf(await (await page.request.get('/games.json')).json());
    const other = versions.find(version => version.game !== MACHINE);
    test.skip(!other, 'the machine has no other regional version');
    const faults = watchFaults(page);
    await playLocalSet(page, local!.set, local!.firmware, other!.game);
    await page.waitForFunction(() => {
      const tape = (window as unknown as { mamekit: { board: { media(): { playing(): boolean; motorOn(): boolean }[] } } })
        .mamekit.board.media()[0]!;
      return tape.playing() && tape.motorOn();
    }, undefined, { timeout: 60_000 });
    expect(await page.evaluate(() => (window as unknown as { mamekit: { config: { game: string } } }).mamekit.config.game)).toBe(other!.game);
    expect(faults.errors.filter(error => !/404/.test(error))).toEqual([]);
  });

  test('a disk title starts itself with LOAD"*",8,1', async ({ page }) => {
    const local = localTitle('floppy');
    test.skip(!local, 'no local disk set and drive firmware under .data/roms');
    const faults = watchFaults(page);
    await playLocalSet(page, local!.set, local!.firmware);
    await page.waitForFunction(() =>
      (window as unknown as { mamekit: { board: { disks(): { spinning(): boolean }[] } } }).mamekit.board.disks()[0]!.spinning(),
    undefined, { timeout: 60_000 });
    const screen = await screenText(page);
    expect(screen).toContain('LOAD"*",8,1');
    expect(screen).toContain('SEARCHING FOR *');
    await expect(page.getByText(/· loading/).first()).toBeVisible({ timeout: 10_000 });
    expect(faults.errors.filter(error => !/404/.test(error))).toEqual([]);
  });

  // A cartridge is in the expansion port before the machine starts, read by
  // area into the card its list names, and starts itself: the program is
  // running out of the cartridge's ROML window, not waiting at READY.
  test('a cartridge title boots straight into the cartridge', async ({ page }) => {
    const shelf = shelves.find(candidate => candidate.kind === 'cartridge' && candidate.mountable && candidate.imageDevice);
    const family = join(repoRoot, '.data/roms', config.software?.dumpsKey ?? 'computers/c64');
    const set = join(family, 'c64_cart', 'kungfum.zip');
    const firmware = [join(family, 'bios', 'c64.zip')];
    test.skip(!shelf || !existsSync(set) || !existsSync(firmware[0]!), 'no mountable cartridge shelf, or no local Kung-Fu Master set and firmware');
    const faults = watchFaults(page);
    await playLocalSet(page, set, firmware);
    await page.waitForFunction(() => {
      const pc = (window as unknown as { mamekit: { board: { snapshot(): { cpus: { pc: number }[] } } } }).mamekit.board.snapshot().cpus[0]!.pc;
      return pc >= 0x8000 && pc < 0xa000;
    }, undefined, { timeout: 60_000 });
    expect(faults.errors.filter(error => !/404/.test(error))).toEqual([]);
  });

  // A bare .crt, as cartridges are mostly found: the port's own chooser reads
  // its header for the card, and the cartridge starts the machine.
  test('a bare .crt boots straight into the cartridge', async ({ page }) => {
    const family = join(repoRoot, '.data/roms', config.software?.dumpsKey ?? 'computers/c64');
    const set = join(family, 'c64_cart', 'pacman.zip');
    const firmware = [join(family, 'bios', 'c64.zip')];
    test.skip(!existsSync(set) || !existsSync(firmware[0]!), 'no local Pac-Man set and firmware');
    // Through a file URL, as e2e/support reaches the repository's own modules.
    const { readZip } = await import(pathToFileURL(join(repoRoot, 'src/runtime/zip.ts')).href) as
      { readZip(bytes: Uint8Array): Promise<Map<string, Uint8Array>> };
    const [rom] = [...(await readZip(new Uint8Array(readFileSync(set)))).values()];
    // MAME's CRT layout (lib/formats/cbm_crt.cpp): a 64-byte header, then one CHIP packet.
    const header = new Uint8Array(0x40);
    header.set(new TextEncoder().encode('C64 CARTRIDGE   '));
    new DataView(header.buffer).setUint32(0x10, 0x40);
    new DataView(header.buffer).setUint16(0x14, 0x0100);
    header[0x18] = 0; // EXROM active
    header[0x19] = 1;
    const chip = new Uint8Array(0x10);
    chip.set(new TextEncoder().encode('CHIP'));
    new DataView(chip.buffer).setUint32(4, 0x10 + rom!.length);
    new DataView(chip.buffer).setUint16(0x0c, 0x8000);
    new DataView(chip.buffer).setUint16(0x0e, rom!.length);
    const file = join(mkdtempSync(join(tmpdir(), 'mamekit-crt-')), 'pacman.crt');
    writeFileSync(file, Buffer.concat([header, chip, rom!]));
    const faults = watchFaults(page);
    await playLocalSet(page, file, firmware);
    await page.waitForFunction(() => {
      const pc = (window as unknown as { mamekit: { board: { snapshot(): { cpus: { pc: number }[] } } } }).mamekit.board.snapshot().cpus[0]!.pc;
      return pc >= 0x8000 && pc < 0xa000;
    }, undefined, { timeout: 60_000 });
    expect(faults.errors.filter(error => !/404/.test(error))).toEqual([]);
  });

  // MAME's own configuration switch, as a toggle: the C64's "Swap joystick
  // ports", for the titles that read port 1.
  test('the machine settings throw MAME\'s own joystick swap', async ({ page }) => {
    const local = localTitle('cassette');
    test.skip(!local, 'no local tape set and firmware under .data/roms');
    test.skip(!config.dipDefaults?.some(dip => dip.config), 'the machine declares no configuration switch');
    await playLocalSet(page, local!.set, local!.firmware);
    const swap = page.locator('[data-machine-setting="JOYSWAP"]');
    await expect(swap).toBeVisible({ timeout: 30_000 });
    await expect(swap).toHaveAttribute('aria-pressed', 'false');
    await swap.click();
    await expect(swap).toHaveAttribute('aria-pressed', 'true');
    const value = await page.evaluate(() => {
      const input = (window as unknown as { mamekit: { input: { latch(): void; read(port: string): number } } }).mamekit.input;
      input.latch();
      return input.read('JOYSWAP');
    });
    expect(value & 1).toBe(1);
  });

  // The computer's own keyboard on screen: a key pressed there is a key the
  // machine reads, as BASIC's echo shows.
  test('the on-screen keyboard types on the computer', async ({ page }) => {
    const local = localTitle('quickload') ?? localTitle('cassette');
    test.skip(!local, 'no local firmware');
    const program = [0x01, 0x08, 0x0e, 0x08, 0x0a, 0x00, 0x99, 0x22, ...[...'QUICK'].map(c => c.charCodeAt(0)), 0x22, 0x00, 0x00, 0x00];
    const file = join(mkdtempSync(join(tmpdir(), 'mamekit-prg-')), 'quick.prg');
    writeFileSync(file, Uint8Array.from(program));
    await playLocalSet(page, file, local!.firmware.slice(0, 1));
    await expect.poll(() => screenText(page), { timeout: 60_000 }).toMatch(/QUICK\s+READY\./);
    await page.locator('[data-onscreen-keyboard]').first().click();
    const panel = page.locator('[data-onscreen-keyboard][role="group"]');
    await expect(panel).toBeVisible();
    for (const key of ['H', 'I']) await panel.locator(`[data-key="${key}"]`).click();
    await expect.poll(() => screenText(page), { timeout: 30_000 }).toMatch(/READY\.\s+HI/);
  });

  // Leaving a computer title keeps where it was; coming back to it carries on
  // from there instead of loading the tape again.
  test('a computer title comes back where it was left', async ({ page }) => {
    const local = localTitle('cassette');
    test.skip(!local, 'no local tape set and firmware under .data/roms');
    await playLocalSet(page, local!.set, local!.firmware);
    await page.waitForFunction(() =>
      (window as unknown as { mamekit: { board: { snapshot(): { frame: number } } } }).mamekit.board.snapshot().frame > 700,
    undefined, { timeout: 90_000 });
    const left = await page.evaluate(async () => {
      dispatchEvent(new Event('pagehide'));
      // The save lands in IndexedDB; wait until it is there.
      for (let tries = 0; tries < 50; tries++) {
        const found = await new Promise<boolean>(resolve => {
          const open = indexedDB.open('mamekit-saves');
          open.onsuccess = () => {
            const db = open.result;
            const request = db.transaction('saves', 'readonly').objectStore('saves').getAll();
            request.onsuccess = () => resolve((request.result as { id: string }[]).some(record => record.id.startsWith('resume:')));
            request.onerror = () => resolve(false);
          };
          open.onerror = () => resolve(false);
        });
        if (found) return true;
        await new Promise(next => setTimeout(next, 100));
      }
      return false;
    });
    expect(left).toBe(true);
    await page.goto(`/app/computers/${MACHINE}/?view=collection`);
    const kept = page.locator('[data-owned-set]').first();
    await expect(kept).toBeVisible({ timeout: 30_000 });
    await kept.locator('[data-play]').click();
    await expect(page.getByText(/Back where you left off/)).toBeVisible({ timeout: 60_000 });
    expect(await page.evaluate(() =>
      (window as unknown as { mamekit: { board: { snapshot(): { frame: number } } } }).mamekit.board.snapshot().frame)).toBeGreaterThan(700);
  });

  // A cassette's samples are the host's media, not machine state: a resume
  // point records which image the deck held, and puts that one back first.
  test('a resumed tape title comes back on the image it was left on', async ({ page }) => {
    const family = join(repoRoot, '.data/roms', config.software?.dumpsKey ?? 'computers/c64');
    const set = join(family, 'c64_cass', '180.zip');
    const firmware = [join(family, 'bios', 'c64.zip')];
    test.skip(!existsSync(set) || !existsSync(firmware[0]!), 'no local two-image tape set (180) and firmware');
    await playLocalSet(page, set, firmware);
    const sides = page.getByRole('combobox', { name: 'Tape image' });
    await expect(sides).toBeVisible({ timeout: 30_000 });
    const second = (await sides.locator('option').allTextContents())[1]!;
    await sides.selectOption(second);
    await expect(page.locator('[data-tape-name]')).toHaveText(second);
    await page.waitForFunction(() =>
      (window as unknown as { mamekit: { board: { snapshot(): { frame: number } } } }).mamekit.board.snapshot().frame > 700,
    undefined, { timeout: 90_000 });
    const kept = await page.evaluate(async () => {
      dispatchEvent(new Event('pagehide'));
      for (let tries = 0; tries < 50; tries++) {
        const media = await new Promise<Record<string, { name: string }> | undefined>(resolve => {
          const open = indexedDB.open('mamekit-saves');
          open.onsuccess = () => {
            const request = open.result.transaction('saves', 'readonly').objectStore('saves').getAll();
            request.onsuccess = () => resolve((request.result as { id: string; media?: Record<string, { name: string }> }[])
              .find(record => record.id.startsWith('resume:'))?.media);
            request.onerror = () => resolve(undefined);
          };
          open.onerror = () => resolve(undefined);
        });
        if (media) return media;
        await new Promise(next => setTimeout(next, 100));
      }
      return undefined;
    });
    expect(Object.values(kept ?? {}).map(image => image.name)).toContain(second);
    await page.goto(`/app/computers/${MACHINE}/?view=collection`);
    const shelved = page.locator('[data-owned-set]').first();
    await expect(shelved).toBeVisible({ timeout: 30_000 });
    await shelved.locator('[data-play]').click();
    await expect(page.getByText(/Back where you left off/)).toBeVisible({ timeout: 60_000 });
    await expect(page.locator('[data-tape-name]')).toHaveText(second);
  });

  // A save is only good against the tape it was made with: when the deck holds
  // another tape now, the save is refused rather than loaded over the wrong
  // samples.
  test('a save whose tape is no longer in the deck is not loaded', async ({ page }) => {
    const family = join(repoRoot, '.data/roms', config.software?.dumpsKey ?? 'computers/c64');
    const set = join(family, 'c64_cass', '180.zip');
    const other = join(family, 'c64_cass', '1985a.zip');
    const firmware = [join(family, 'bios', 'c64.zip')];
    test.skip(![set, other, firmware[0]!].every(path => existsSync(path)), 'no local 180 and 1985 tape sets and firmware');
    await playLocalSet(page, set, firmware);
    const sides = page.getByRole('combobox', { name: 'Tape image' });
    await expect(sides).toBeVisible({ timeout: 30_000 });
    const second = (await sides.locator('option').allTextContents())[1]!;
    await sides.selectOption(second);
    await expect(page.locator('[data-tape-name]')).toHaveText(second);
    await page.getByRole('button', { name: 'Save state', exact: true }).click();
    await expect(page.getByText(/^Saved · frame/)).toBeVisible({ timeout: 30_000 });
    const chooser = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: 'Open tape', exact: true }).click();
    await (await chooser).setFiles(other);
    await expect(page.locator('[data-tape-name]')).not.toHaveText(second, { timeout: 30_000 });
    const replacement = await page.locator('[data-tape-name]').textContent();
    await page.getByRole('button', { name: 'Load latest save', exact: true }).click();
    await expect(page.getByText(/That save needs/)).toBeVisible({ timeout: 30_000 });
    await expect(page.locator('[data-tape-name]')).toHaveText(replacement!);
  });

  // Two sets can give different tapes one name: batman and batmano both hold
  // a Batman_Side_1.tap. A save records the bytes too, so the other tape of
  // that name is not taken for the one it was made with.
  test('a save is not loaded over another tape of the same name', async ({ page }) => {
    const family = join(repoRoot, '.data/roms', config.software?.dumpsKey ?? 'computers/c64');
    const set = join(family, 'c64_cass', 'batman.zip');
    const other = join(family, 'c64_cass', 'batmano.zip');
    const firmware = [join(family, 'bios', 'c64.zip')];
    test.skip(![set, other, firmware[0]!].every(path => existsSync(path)), 'no local batman and batmano tape sets and firmware');
    await playLocalSet(page, set, firmware);
    const name = page.locator('[data-tape-name]');
    await expect(name).toHaveText(/\.tap$/i, { timeout: 30_000 });
    const mounted = await name.textContent();
    await page.getByRole('button', { name: 'Save state', exact: true }).click();
    await expect(page.getByText(/^Saved · frame/)).toBeVisible({ timeout: 30_000 });
    const chooser = page.waitForEvent('filechooser');
    // The deck logs each mount; the other set's tape has the same name, so the
    // strip alone cannot show it went in.
    const remounted = page.waitForEvent('console', { predicate: message => /\[tape .*\] mounted /.test(message.text()), timeout: 30_000 });
    await page.getByRole('button', { name: 'Open tape', exact: true }).click();
    await (await chooser).setFiles(other);
    await remounted;
    await expect(name).toHaveText(mounted!);
    await page.getByRole('button', { name: 'Load latest save', exact: true }).click();
    await expect(page.getByText(/That save needs the .* it was made with/)).toBeVisible({ timeout: 30_000 });
  });

  // A `.wav` tape, read by MAME's own wavfile.cpp into the cassette image: the
  // title starts itself and the KERNAL finds the program on it.
  test('a .wav tape title starts itself and finds its program', async ({ page }) => {
    const family = join(repoRoot, '.data/roms', config.software?.dumpsKey ?? 'computers/c64');
    const set = join(family, 'c64_cass', 'midway.zip');
    const firmware = [join(family, 'bios', 'c64.zip')];
    test.skip(!shelves.some(shelf => shelf.kind === 'cassette' && shelf.extensions.includes('wav')) ||
      !existsSync(set) || !existsSync(firmware[0]!), 'no .wav tape shelf, or no local Midway Campaign set and firmware');
    const faults = watchFaults(page);
    await playLocalSet(page, set, firmware);
    await expect.poll(() => screenText(page), { timeout: 120_000 }).toContain('FOUND MIDWAY CAMPAIGN');
    expect(faults.errors.filter(error => !/404/.test(error))).toEqual([]);
  });

  // A quickload has no transport to work: the device holds the file for its
  // own delay, writes it into memory, and only then is RUN typed.
  test('a quickload title goes into memory and starts with RUN', async ({ page }) => {
    const local = localTitle('quickload');
    test.skip(!local, 'no local quickload set and firmware under .data/roms');
    const faults = watchFaults(page);
    await playLocalSet(page, local!.set, local!.firmware);
    await expect(page.locator('[data-quickload-readout]')).toHaveText(/IN MEMORY/, { timeout: 60_000 });
    await page.waitForFunction(() =>
      !(window as unknown as { mamekit: { board: { quickloads(): { pending(): boolean }[] } } }).mamekit.board.quickloads()[0]!.pending(),
    undefined, { timeout: 60_000 });
    await expect.poll(() => screenText(page), { timeout: 30_000 }).toContain('RUN');
    expect(faults.errors.filter(error => !/404/.test(error))).toEqual([]);
  });

  // Most .prg files are in no software list: a bare one dropped in the room
  // lands on the quickload shelf, and RUN starts it.
  test('a bare .prg quickloads and runs', async ({ page }) => {
    const local = localTitle('quickload') ?? localTitle('cassette');
    test.skip(!local || !shelves.some(shelf => shelf.kind === 'quickload' && shelf.extensions.includes('prg')),
      'no quickload shelf that reads .prg, or no local firmware');
    // 10 PRINT"QUICK", tokenised, loading at $0801.
    const program = [0x01, 0x08, 0x0e, 0x08, 0x0a, 0x00, 0x99, 0x22, ...[...'QUICK'].map(c => c.charCodeAt(0)), 0x22, 0x00, 0x00, 0x00];
    const file = join(mkdtempSync(join(tmpdir(), 'mamekit-prg-')), 'quick.prg');
    writeFileSync(file, Uint8Array.from(program));
    const faults = watchFaults(page);
    await playLocalSet(page, file, local!.firmware.slice(0, 1));
    await expect(page.locator('[data-quickload-name]')).toHaveText('quick.prg', { timeout: 60_000 });
    // RUN fills its own 40-column row; the program prints on the next.
    await expect.poll(() => screenText(page), { timeout: 60_000 }).toMatch(/RUN\s+QUICK/);
    expect(faults.errors.filter(error => !/404/.test(error))).toEqual([]);
  });

  // A title whose MAME usage note names its own command starts with it:
  // Jingle Disk's first file is a utility, so LOAD"*",8,1 would start nothing.
  test('a title with its own start command in MAME\'s note types that', async ({ page }) => {
    const set = join(repoRoot, '.data/roms', config.software?.dumpsKey ?? 'computers/c64', 'c64_flop_misc', 'jingldsk.zip');
    const local = localTitle('floppy');
    test.skip(!existsSync(set) || !local, 'no local Jingle Disk set and drive firmware');
    const faults = watchFaults(page);
    await playLocalSet(page, set, local!.firmware);
    await page.waitForFunction(() =>
      (window as unknown as { mamekit: { board: { disks(): { spinning(): boolean }[] } } }).mamekit.board.disks()[0]!.spinning(),
    undefined, { timeout: 60_000 });
    expect(await screenText(page)).toContain('LOAD"JINGLE",8,1');
    expect(faults.errors.filter(error => !/404/.test(error))).toEqual([]);
  });

  // Off by default: it pulls a real dump over the network, and then needs the
  // machine's own firmware, which the web search also has to find.
  test('fetches a set from the web and boots the machine with it mounted', async ({ page }) => {
    test.skip(!process.env.MAMEKIT_E2E_ROMSEARCH, 'set MAMEKIT_E2E_ROMSEARCH=1 to fetch a real set');
    const listed = firstListed();
    test.skip(!listed, 'no title is on the mountable shelf');
    const faults = watchFaults(page);
    await page.goto(`/app/computers/${MACHINE}/`);
    await page.locator('[data-room]').waitFor({ state: 'visible' });
    if ((config.shelves ?? []).length > 1) await page.locator(`[data-media-tab="${mountable!.list}"]`).click();
    await page.locator('[data-shelf-search]').fill(listed!.title);
    // One gesture: the tile fetches the title's default version and plays it.
    await page.locator(`[data-shelf-title="${listed!.name}"] [data-tile-cover]`).click();

    // The machine asks for its firmware: the web search finds it under the
    // machine's own dump directory.
    await page.locator('[data-dropzone]').waitFor({ state: 'visible' });
    await page.getByRole('button', { name: /try web search/i }).click();
    await page.waitForFunction(
      () => Boolean((window as unknown as { mamekit?: unknown }).mamekit),
      undefined,
      { timeout: 120_000 },
    );
    await expect(page.getByRole('status').filter({ hasText: /mounted/ }).first()).toBeVisible();
    // One panel under the screen (issue #157): the tape transport is a strip
    // of the machine's own control panel and Reset / Fast-forward are a group
    // in its toolbar, not panels of their own. The screen yields room to the
    // panel, so nothing is pushed below the fold and the page needs no
    // scrolling.
    await expect(page.locator('[data-deck] [data-media-bay="tape"]')).toBeVisible();
    // A tape title boots with every other medium's slot empty, as MAME's
    // `-iec8 ""` does; the disk drive's strip says so and offers to connect.
    for (const slot of shelves.filter(shelf => shelf.kind !== mountable!.kind).flatMap(shelf => shelf.slots ?? [])) {
      await expect(page.locator(`[data-deck] [data-detached="${slot}"]`)).toBeVisible();
    }
    await expect(page.locator('[data-deck] [data-toolbar] [data-computer-controls]')).toBeVisible();
    const layout = await page.evaluate(() => {
      const panel = document.querySelector('[data-deck]')!.getBoundingClientRect();
      return { bottom: Math.round(panel.bottom), viewport: innerHeight, scrollHeight: document.documentElement.scrollHeight };
    });
    expect(layout.bottom).toBeLessThanOrEqual(layout.viewport);
    expect(layout.scrollHeight).toBeLessThanOrEqual(layout.viewport + 1);
    // The firmware search tries the clone's own set name before the family's,
    // and a computer has no bezel: both are 404s the browser logs as errors.
    expect(faults.errors.filter(error => !/404/.test(error))).toEqual([]);
  });
});

// The ZX Spectrum (issue #165): a tape on the machine's own cassette, which
// no slot carries and no motor line drives, and a cartridge whose list is
// the ZX Interface 2's, so the title puts that card in the expansion port.
const SPECTRUM = 'spectrum';
const spectrumDir = join(repoRoot, 'dist/games/computers', SPECTRUM);
const spectrumDumps = join(repoRoot, '.data/roms/computers/spectrum');

test.describe('ZX Spectrum room', () => {
  test.skip(!existsSync(join(spectrumDir, 'config.json')), `generate the computer first: node bin/mamekit.js ${SPECTRUM}`);
  const firmware = [join(spectrumDumps, 'bios', 'spectrum.zip')];

  // j"" typed in K mode (LOAD ""), then PLAY: the ROM loader reads the tape
  // with the machine fast-forwarding, and the deck says CASSETTE, MAME's own
  // name for it, not the C64's DATASSETTE.
  test('a tape title starts itself with LOAD "" and warps through its load', async ({ page }) => {
    const set = join(spectrumDumps, 'spectrum_cass', 'mminer.zip');
    test.skip(!existsSync(set) || !existsSync(firmware[0]!), 'no local Manic Miner set and 48K firmware');
    const faults = watchFaults(page);
    await playLocalSet(page, set, firmware, undefined, SPECTRUM);
    await page.waitForFunction(() =>
      (window as unknown as { mamekit: { board: { media(): { playing(): boolean }[] } } }).mamekit.board.media()[0]!.playing(),
    undefined, { timeout: 60_000 });
    await expect(page.locator('[data-deck] [data-media-bay="tape"]')).toContainText('CASSETTE');
    await expect(page.getByText(/· loading/).first()).toBeVisible({ timeout: 10_000 });
    expect(faults.errors.filter(error => !/404/.test(error))).toEqual([]);
  });

  // The cartridge pages over BASIC's ROM: the first bytes the Z80 sees are
  // Jet Pac's (F3 3E), not the 48K ROM's (F3 AF).
  test('a cartridge title boots with the Interface 2 in the expansion port', async ({ page }) => {
    const set = join(spectrumDumps, 'spectrum_cart', 'jetpac.zip');
    test.skip(!existsSync(set) || !existsSync(firmware[0]!), 'no local Jet Pac set and 48K firmware');
    const faults = watchFaults(page);
    const card = page.waitForEvent('console', { predicate: message => /booting with -exp intf2/.test(message.text()), timeout: 60_000 });
    await playLocalSet(page, set, firmware, undefined, SPECTRUM);
    await card;
    await page.waitForFunction(() => {
      const board = (window as unknown as { mamekit: { board: { memory(target: { cpu: string; space: string }): { read(address: number): number } } } }).mamekit.board;
      return board.memory({ cpu: 'maincpu', space: 'program' }).read(1) === 0x3e;
    }, undefined, { timeout: 60_000 });
    expect(faults.errors.filter(error => !/404/.test(error))).toEqual([]);
  });

  // Gyruss reads only the Interface 2's other socket -- keys 1 to 5, MAME's
  // player 2 -- and under MAME too its title ignores player 1's fire. The
  // joystick keys follow the port it reads, with nobody touching anything,
  // and the button pins player 1 back.
  test('the joystick moves to the second port for a title that reads only that one', async ({ page }) => {
    const set = join(spectrumDumps, 'spectrum_cart', 'gyruss.zip');
    test.skip(!existsSync(set) || !existsSync(firmware[0]!), 'no local Gyruss set and 48K firmware');
    const faults = watchFaults(page);
    await playLocalSet(page, set, firmware, undefined, SPECTRUM);
    // peek, not read: a read is the program's, and the joystick follows those.
    const port = (tag: string): Promise<number> => page.evaluate(name =>
      (window as unknown as { mamekit: { input: { peek(tag: string): number } } }).mamekit.input.peek(name), tag);
    const seat = page.locator('[data-joystick-seat]');
    await expect(seat).toHaveAttribute('aria-pressed', 'true', { timeout: 30_000 });
    await page.keyboard.down('KeyX');
    await expect.poll(() => port('exp:LINE3')).toBe(0x0f);
    expect(await port('exp:LINE4')).toBe(0x1f);
    await page.keyboard.up('KeyX');
    await expect.poll(() => port('exp:LINE3')).toBe(0x1f);
    await seat.click();
    await expect(seat).toHaveAttribute('aria-pressed', 'false');
    await page.keyboard.down('KeyX');
    await expect.poll(() => port('exp:LINE4')).toBe(0x1e);
    await page.keyboard.up('KeyX');
    expect(faults.errors.filter(error => !/404/.test(error))).toEqual([]);
  });
});
