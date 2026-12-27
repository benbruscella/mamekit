// A phone through the real app: the touch panel (issue #355).
//
// The unit spec covers what a machine's bindings plan and where it all goes.
// This proves the page delivers it: real touches, sent as Chromium's own touch
// events rather than calls into the app, reaching the port bytes the board
// reads, with the picture and the panel inside the glass and not over each
// other. One machine per shape of panel is enough; none is special to the app.

import { devices, expect, test, type CDPSession, type Page } from '@playwright/test';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { contractFor, loadContracts, repoRoot } from '../support/contracts.ts';
import { bootGame, watchFaults } from '../support/game.ts';

const wanted = process.env.MAMEKIT_E2E_GAMES?.split(',').map(game => game.trim());
/** a lever alone, a lever and buttons, six buttons, two levers, a trackball, an analogue stick, buttons alone */
const GAMES = ['pacman', 'dkong', 'sf2', 'robotron', 'centiped', 'paperboy', 'asteroid'];

const { defaultBrowserType: _, ...phone } = devices['iPhone 15'];
const VIEWS = {
  upright: { width: 393, height: 659 },
  'on its side': { width: 734, height: 343 },
};

interface Binding { port: string; mask: number; type?: string; player?: number; activeLow?: boolean }
interface App {
  mamekit: { config: { bindings: Binding[] }; input: { read(tag: string): number }; step(n: number): void };
}

const step = (page: Page, frames = 1) => page.evaluate(n => (window as unknown as App).mamekit.step(n), frames);

/** Whether player one's control of this MAME type is held, by the port byte the board reads. */
const held = (page: Page, type: string) => page.evaluate(name => {
  const { config, input } = (window as unknown as App).mamekit;
  const binding = config.bindings.find(b => b.type === name && (b.player ?? 1) === 1);
  if (!binding) throw new Error(`no ${name}`);
  const set = (input.read(binding.port) & binding.mask) !== 0;
  return binding.activeLow === false ? set : !set;
}, type);

const portValue = (page: Page, pattern: string) => page.evaluate(source => {
  const { config, input } = (window as unknown as App).mamekit;
  const binding = config.bindings.find(b => new RegExp(source).test(b.type ?? '') && (b.player ?? 1) === 1)!;
  return input.read(binding.port) & binding.mask;
}, pattern);

/** Thumbs on the glass. Each call says where all of them now are. */
function thumbs(cdp: CDPSession) {
  let down = 0;
  return async (...points: [number, number][]): Promise<void> => {
    const touchPoints = points.map(([x, y], id) => ({ x, y, id }));
    const type = points.length > down ? 'touchStart' : points.length < down ? 'touchEnd' : 'touchMove';
    down = points.length;
    await cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
  };
}

async function middle(page: Page, selector: string): Promise<[number, number]> {
  const box = (await page.locator(selector).first().boundingBox())!;
  return [box.x + box.width / 2, box.y + box.height / 2];
}

for (const [view, viewport] of Object.entries(VIEWS)) {
  test.describe(`on a phone, ${view}`, () => {
    test.use({ ...phone, viewport });

    for (const game of GAMES.filter(name => (!wanted || wanted.includes(name)) && loadContracts().some(c => c.game === name))) {
      test(`${game} fits the glass and is played with thumbs`, async ({ page, context }, info) => {
        const faults = await bootGame(page, contractFor(game), { qa: true });
        const touch = thumbs(await context.newCDPSession(page));
        await expect(page.locator('[data-touch]')).toBeVisible();
        await step(page, 600);
        const shot = async (name: string) => {
          await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
          await info.attach(name, { body: await page.screenshot({ path: info.outputPath(`${name}.png`) }), contentType: 'image/png' });
        };
        await shot('rest');

        // Nothing wider than the phone, and no control over the picture.
        expect(await page.evaluate(() => innerWidth), 'the page is as wide as the phone').toBe(viewport.width);
        const picture = (await page.locator('[data-cab] canvas:visible').first().boundingBox())!;
        for (const control of await page.locator('[data-touch-pill],[data-touch-cap],[data-touch-stick],[data-touch-ball],[data-touch-words]:not(:empty)').all()) {
          const box = (await control.boundingBox())!;
          const name = await control.evaluate(element => element.outerHTML.slice(0, 80));
          expect(box.x >= 0 && box.y >= 0 && box.x + box.width <= viewport.width && box.y + box.height <= viewport.height, `on the glass: ${name}`).toBe(true);
          const apart = box.x >= picture.x + picture.width - 1 || box.x + box.width <= picture.x + 1
            || box.y >= picture.y + picture.height - 1 || box.y + box.height <= picture.y + 1;
          expect(apart, `clear of the picture: ${name}`).toBe(true);
        }

        // Coin and start, as a thumb taps them.
        for (const type of ['IPT_COIN1', 'IPT_START1']) {
          const pill = page.locator(`[data-touch-pill="${type}"]`);
          if (!await pill.count()) continue;
          await touch(await middle(page, `[data-touch-pill="${type}"]`));
          await step(page);
          expect(await held(page, type), `${type} while it is touched`).toBe(true);
          await step(page, 8);
          await touch();
          await step(page);
          expect(await held(page, type), `${type} let go`).toBe(false);
          await step(page, 60);
        }

        const caps = page.locator('[data-touch-zone=buttons] [data-touch-cap]');
        const button = await caps.count() ? await middle(page, '[data-touch-zone=buttons] [data-touch-cap]') : undefined;
        // The lever is drawn low in its zone, clear of the buttons: aim at the lever.
        const drawn = '[data-touch-stick=left],[data-touch-ball]';
        const [x, y] = await page.locator(drawn).count() ? await middle(page, drawn) : [0, 0];
        const lever = await page.evaluate(() => (window as unknown as App).mamekit.config.bindings
          .filter(b => (b.player ?? 1) === 1).map(b => b.type ?? '').find(type => /^IPT_JOYSTICK(LEFT)?_LEFT$/.test(type)));
        if (await page.locator('[data-touch-stick=left]').count() && lever) {
          // A lean, a slide straight across to the other side, and a button
          // under the other thumb while it is held.
          const right = lever.replace(/LEFT$/, 'RIGHT');
          const ring = page.locator('[data-touch-stick=left]');
          const bolted = await ring.boundingBox();
          await touch([x - 45, y]);
          await step(page);
          expect(await held(page, lever), 'leaning left, from where the thumb came down').toBe(true);
          expect(await ring.boundingBox(), 'the base does not come to the thumb').toEqual(bolted);
          await shot('leaning');
          await touch([x + 45, y]);
          await step(page);
          expect(await held(page, lever), 'slid across').toBe(false);
          expect(await held(page, right), 'leaning right').toBe(true);
          // Far past the end the knob is against the wall and the base has not moved.
          const planted = (await ring.boundingBox())!;
          await touch([x + 150, y]);
          await step(page);
          expect(await ring.boundingBox(), 'nor follow it').toEqual(planted);
          const knob = (await ring.locator('[data-touch-nub]').boundingBox())!;
          expect(knob.x + knob.width, 'the knob stops at the ring').toBeLessThanOrEqual(planted.x + planted.width);
          expect(await held(page, right), 'still leaning right').toBe(true);
          await shot('at the wall');
          await touch([x + 45, y]);
          if (button) {
            await touch([x + 45, y], button);
            await step(page);
            expect(await held(page, 'IPT_BUTTON1'), 'a button under the other thumb').toBe(true);
            expect(await held(page, right), 'and the stick still held').toBe(true);
            await shot('both thumbs');
          }
          await touch();
          await step(page);
          expect(await held(page, right), 'let go').toBe(false);
        } else if (await page.locator('[data-touch-ball]').count()) {
          const before = await portValue(page, '^IPT_(TRACKBALL|DIAL|MOUSE)');
          await touch([x, y]);
          for (let at = 4; at <= 40; at += 4) { await touch([x + at, y]); await step(page); }
          expect(await portValue(page, '^IPT_(TRACKBALL|DIAL|MOUSE)'), 'the ball turned').not.toBe(before);
          await shot('rolling');
          await touch();
        } else if (await page.locator('[data-touch-stick=left]').count()) {
          const read = () => portValue(page, '^IPT_AD_STICK_X');
          const rest = await read();
          await touch([x, y]);
          await touch([x - 20, y]);
          await step(page, 3);
          const some = await read();
          await touch([x - 60, y]);
          await step(page, 3);
          const most = await read();
          expect(Math.abs(some - rest), 'a little lean is a little').toBeGreaterThan(0);
          expect(Math.abs(most - rest), 'and a full lean is more').toBeGreaterThan(Math.abs(some - rest));
          await shot('leaning');
          await touch();
        } else if (button) {
          await touch(button);
          await step(page);
          await shot('pressed');
          await touch();
        }

        // The rest of the cabinet's controls are a sheet over the game.
        await page.locator('[data-touch-pill=menu]').tap();
        await expect(page.locator('[data-deck]')).toBeVisible();
        await shot('menu');
        const first = await page.locator('[data-toolbar] button:visible').evaluateAll(buttons => buttons
          .map(button => ({ text: button.textContent, box: button.getBoundingClientRect() }))
          .sort((a, b) => a.box.top - b.box.top || a.box.left - b.box.left)[0]!.text);
        expect(first, 'the way out is the first thing on it').toBe('Exit game');
        await page.touchscreen.tap(viewport.width / 2, 20);
        await expect(page.locator('[data-deck]')).toBeHidden();
        expect(faults.errors).toEqual([]);
      });
    }

    // A phone locked upright, laid on its side: the page turns itself, so the
    // glass's up is the game's left.
    if (view === 'upright') test('the page turns sideways on a phone that will not', async ({ page, context }, info) => {
      const game = 'dkong';
      test.skip(Boolean(wanted && !wanted.includes(game)), 'not selected');
      const faults = await bootGame(page, contractFor(game), { qa: true });
      await step(page, 600);
      const canvas = page.locator('[data-cab] canvas:visible').first();
      const before = (await canvas.boundingBox())!;
      const press = async (selector: string) => page.locator(selector).tap();
      await press('[data-touch-pill=menu]');
      await press('[data-turn]');
      await expect(page.locator('[data-deck]')).toBeHidden();
      const picture = (await canvas.boundingBox())!;
      expect(picture.width / picture.height, 'the picture lies on its side').toBeCloseTo(before.height / before.width, 1);
      for (const control of await page.locator('[data-touch-pill],[data-touch-cap],[data-touch-stick]').all()) {
        const box = (await control.boundingBox())!;
        expect(box.x >= 0 && box.y >= 0 && box.x + box.width <= viewport.width && box.y + box.height <= viewport.height, 'on the glass').toBe(true);
        expect(box.y >= picture.y + picture.height - 1 || box.y + box.height <= picture.y + 1, 'clear of the picture').toBe(true);
      }
      const touch = thumbs(await context.newCDPSession(page));
      const [x, y] = await middle(page, '[data-touch-stick=left]');
      const [zoneX, zoneY] = await middle(page, '[data-touch-zone=left]');
      expect(Math.hypot(x - zoneX, y - zoneY), 'the stick is in place at once').toBeLessThan(2);
      const button = await middle(page, '[data-touch-zone=buttons] [data-touch-cap]');
      for (const [dx, dy, type] of [[0, -45, 'LEFT'], [0, 45, 'RIGHT'], [45, 0, 'UP'], [-45, 0, 'DOWN']] as const) {
        await touch([x, y]);
        await touch([x + dx, y + dy]);
        await step(page);
        expect(await held(page, `IPT_JOYSTICK_${type}`), `${type}, as the player sees it`).toBe(true);
        await touch();
        await step(page);
      }
      await touch([x, y]);
      await touch([x, y + 45]);
      await touch([x, y + 45], button);
      await step(page);
      expect(await held(page, 'IPT_BUTTON1')).toBe(true);
      const shot = async (name: string) => info.attach(name, { body: await page.screenshot({ path: info.outputPath(`${name}.png`) }), contentType: 'image/png' });
      await shot('turned');
      await touch();
      await press('[data-touch-pill=menu]');
      await page.waitForTimeout(300);
      await shot('turned menu');
      // A phone that rotates after all lays the page out itself.
      await page.setViewportSize(VIEWS['on its side']);
      await expect(page.locator('html[data-page-turned]')).toHaveCount(0);
      await expect(page.locator('[data-turn]')).toBeHidden();
      await page.setViewportSize(viewport);
      await expect(page.locator('html[data-page-turned]')).toHaveCount(1);
      await press('[data-turn]');
      expect(await canvas.boundingBox(), 'and back').toEqual(before);
      expect(faults.errors).toEqual([]);
    });

    test('the machines are in a drawer behind a menu button', async ({ page }, info) => {
      const faults = watchFaults(page);
      await page.goto('/app/consoles/nes/');
      const nav = page.locator('[data-side-nav]');
      const toggle = page.locator('[data-nav-toggle]');
      await expect(toggle).toBeVisible();
      await expect(nav).toBeHidden();
      await toggle.tap();
      await expect(nav).toBeVisible();
      await expect(nav.locator('[data-nav-machine=nes]')).toBeInViewport();
      await page.waitForTimeout(250);
      await info.attach('drawer', { body: await page.screenshot({ path: info.outputPath('drawer.png') }), contentType: 'image/png' });
      const across = await nav.evaluate(element => element.scrollWidth - element.clientWidth);
      expect(across, 'nothing to scroll sideways').toBeLessThanOrEqual(0);
      // Taller than the phone, it scrolls to its last link under a thumb.
      expect(await nav.evaluate(element => element.clientHeight), 'as tall as the glass').toBe(viewport.height);
      await (await page.context().newCDPSession(page)).send('Input.synthesizeScrollGesture',
        { x: 120, y: viewport.height * 0.7, yDistance: -1000, gestureSourceType: 'touch' });
      await expect(nav.locator('[data-nav-more] a').last()).toBeInViewport({ ratio: 1 });
      await page.touchscreen.tap(viewport.width - 12, viewport.height / 2);
      await expect(nav, 'a tap beside it shuts it').toBeHidden();
      await toggle.tap();
      await page.keyboard.press('Escape');
      await expect(nav, 'and so does Esc, without leaving the page').toBeHidden();
      expect(page.url()).toContain('/consoles/nes/');
      await toggle.tap();
      await nav.locator('[data-nav-machine=gameboy]').tap();
      await expect(page).toHaveURL(/\/consoles\/gameboy\//);
      await expect(page.locator('[data-room]')).toBeVisible();
      await expect(nav).toBeHidden();
      // On the menu a section switches in place, and the drawer gets out of its way.
      await toggle.tap();
      await nav.locator('[data-tab=arcade]').tap();
      await expect(page).toHaveURL(/\/app\/arcade\//);
      await expect(page.locator('[data-game-wall]')).toBeVisible();
      await expect(nav).toBeHidden();
      await toggle.tap();
      await nav.locator('[data-tab=computers]').tap();
      await expect(page).toHaveURL(/\/app\/computers\//);
      await expect(nav).toBeHidden();
      expect(await page.evaluate(() => document.documentElement.scrollWidth), 'the page is as wide as the phone').toBe(viewport.width);
      expect(faults.errors).toEqual([]);
    });

    // What the home page says of the menu and of a gamepad.
    if (view === 'upright') test('saves and loads by touch, and a gamepad puts the panel away', async ({ page }) => {
      const game = 'dkong';
      test.skip(Boolean(wanted && !wanted.includes(game)), 'not selected');
      await page.addInitScript(() => {
        const w = window as unknown as { __pads: unknown[] };
        w.__pads = [];
        Object.defineProperty(navigator, 'getGamepads', { value: () => w.__pads, configurable: true });
      });
      const faults = await bootGame(page, contractFor(game), { qa: true });
      const frame = () => page.evaluate(() =>
        (window as unknown as { mamekit: { board: { snapshot(): { frame: number } } } }).mamekit.board.snapshot().frame);
      await step(page, 200);
      const saved = await frame();
      const menu = page.locator('[data-touch-pill=menu]');
      const deck = page.locator('[data-saves-deck]');
      await menu.tap();
      await deck.getByRole('button', { name: /save state/i }).tap();
      await expect(page.locator('[data-toast]').last()).toContainText('Saved');
      await page.touchscreen.tap(viewport.width / 2, 20);
      await expect(page.locator('[data-deck]')).toBeHidden();
      await step(page, 200);
      expect(await frame()).toBeGreaterThan(saved);
      await menu.tap();
      await deck.getByRole('button', { name: /load latest/i }).tap();
      await expect.poll(frame, 'back where it was saved').toBe(saved);
      await page.evaluate(() => {
        (window as unknown as { __pads: unknown[] }).__pads = [{
          index: 0, id: 'Synthetic Pad', mapping: 'standard', connected: true, timestamp: 0, axes: [0, 0, 0, 0],
          buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })),
        }];
      });
      await step(page);
      await expect(page.locator('[data-touch-stick]')).toBeHidden();
      await page.evaluate(() => { (window as unknown as { __pads: unknown[] }).__pads = []; });
      await step(page);
      await expect(page.locator('[data-touch-stick]'), 'and comes back without it').toBeVisible();
      expect(faults.errors).toEqual([]);
    });

    test('the home page shows it', async ({ page }) => {
      const faults = watchFaults(page);
      await page.goto('/');
      await page.locator('a.onphone').tap();
      const section = page.locator('#phone');
      await expect(section.getByRole('heading', { name: 'Play it on your phone.' })).toBeInViewport();
      for (const phone of await section.locator('.phone').all()) {
        await phone.scrollIntoViewIfNeeded();
        const picture = phone.locator('img');
        await expect.poll(() => picture.evaluate((image: HTMLImageElement) => image.naturalWidth), 'its picture is shipped').toBeGreaterThan(0);
        const box = (await phone.boundingBox())!;
        expect(box.x >= 0 && box.x + box.width <= viewport.width, 'inside the page').toBe(true);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth), 'nothing to scroll sideways').toBe(viewport.width);
      expect(faults.errors).toEqual([]);
    });

    test('a search shows its results, not the machine', async ({ page }, info) => {
      const faults = watchFaults(page);
      await page.goto('/app/consoles/nes/');
      const banner = page.locator('[data-machine-banner]');
      const search = page.locator('[data-shelf-search]');
      const tiles = page.locator('[data-shelf-title]');
      await expect(banner).toBeVisible();
      await expect(tiles.first()).toBeAttached();
      await page.evaluate(() => scrollTo(0, 2000));
      await search.fill('mario');
      await expect(banner).toBeHidden();
      await expect(page.locator('[data-shelf-count]'), 'how many it found').toBeVisible();
      await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
      await info.attach('search', { body: await page.screenshot({ path: info.outputPath('search.png') }), contentType: 'image/png' });
      const top = (await tiles.first().boundingBox())!.y;
      expect(top, 'the first result is in the top half, over the keyboard').toBeLessThan(viewport.height / 2);
      await page.locator('[data-filter-clear]').tap();
      await expect(banner, 'and comes back').toBeVisible();
      await expect(search).toHaveValue('');
      // The arcade's cards are taller than a phone on its side: the first one
      // starts under the header, not behind it.
      await page.goto('/app/arcade/');
      await page.locator('[data-game-wall]').waitFor({ state: 'visible' });
      await page.locator('input[placeholder^=Search]').fill('kong');
      const header = await page.locator('input[placeholder^=Search]').evaluate(box => box.getBoundingClientRect().bottom);
      await expect.poll(async () => (await page.locator('[data-selected]').boundingBox())!.y, 'clear of the header').toBeGreaterThan(header);
      expect(faults.errors).toEqual([]);
    });

    // A console whose controller is a pad gets its cross, which stays put: a
    // tap on an arm is a press, a corner holds two.
    const cartridge = join(repoRoot, '.data/roms/consoles/nes/smb.zip');
    test('nes is played with a cross', async ({ page, context }, info) => {
      test.skip(Boolean(wanted && !wanted.includes('nes')) || !existsSync(cartridge), 'no local cartridge');
      const faults = watchFaults(page);
      // The shelf's own fetch, answered from the local dump.
      await page.route('**/consoles/nes/smb.zip', route => route.fulfill({ path: cartridge, contentType: 'application/zip' }));
      await page.goto('/app/consoles/nes/?qa=1');
      await page.locator('[data-room]').waitFor({ state: 'visible' });
      await page.locator('[data-shelf-search]').fill('Super Mario Bros.');
      // An iPhone zooms to a text box under 16px and stays zoomed, so the game
      // opened from a search ran off the glass. Boxes are 16px, and a page
      // zoomed some other way comes back to its own scale.
      expect(await page.locator('[data-shelf-search]').evaluate(box => parseFloat(getComputedStyle(box).fontSize))).toBeGreaterThanOrEqual(16);
      const zoom = await context.newCDPSession(page);
      await zoom.send('Emulation.setPageScaleFactor', { pageScaleFactor: 16 / 14 });
      await expect.poll(() => page.evaluate(() => visualViewport!.scale)).toBeGreaterThan(1.1);
      await page.locator('[data-shelf-title="smb"] [data-tile-cover]').click();
      await page.waitForFunction(() => Boolean((window as unknown as { mamekit?: unknown }).mamekit), undefined, { timeout: 60_000 });
      const cross = page.locator('[data-touch-cross=left]');
      await expect(cross).toBeVisible();
      await expect.poll(() => page.evaluate(() => visualViewport!.scale), 'the game is at its own scale').toBe(1);
      await expect(page.locator('[data-touch-stick]')).toHaveCount(0);
      await step(page, 120);
      const touch = thumbs(await context.newCDPSession(page));
      const start = await middle(page, '[data-touch-pill=IPT_START]');
      await touch(start); await step(page, 6); await touch(); await step(page, 200);

      const placed = (await cross.boundingBox())!;
      const [x, y] = await middle(page, '[data-touch-cross=left]');
      const arm = placed.width * 0.32;
      const pressed = async () => {
        await step(page);
        const out: string[] = [];
        for (const way of ['UP', 'DOWN', 'LEFT', 'RIGHT']) if (await held(page, `IPT_JOYSTICK_${way}`)) out.push(way);
        return out;
      };
      for (const [dx, dy, ways] of [[-arm, 0, ['LEFT']], [0, -arm, ['UP']], [0, arm, ['DOWN']], [arm, 0, ['RIGHT']], [arm, arm, ['DOWN', 'RIGHT']]] as const) {
        await touch([x + dx, y + dy]);
        expect(await pressed(), 'a tap on an arm').toEqual([...ways]);
        await touch();
        expect(await pressed(), 'let go').toEqual([]);
      }
      // Running right and jumping: one thumb rolls on the cross, one is on A.
      const caps = page.locator('[data-touch-zone=buttons] [data-touch-cap]');
      const a = (await caps.nth((await caps.allTextContents()).indexOf('A')).boundingBox())!;
      await touch([x + arm, y]);
      await touch([x + arm + 60, y], [a.x + a.width / 2, a.y + a.height / 2]);
      expect(await pressed(), 'past the end of the arm').toEqual(['RIGHT']);
      expect(await held(page, 'IPT_BUTTON2'), 'A').toBe(true);
      expect(await cross.boundingBox(), 'the cross does not move').toEqual(placed);
      await step(page, 20);
      await info.attach('cross', { body: await page.screenshot({ path: info.outputPath('cross.png') }), contentType: 'image/png' });
      await touch();
      expect(await page.evaluate(() => innerWidth), 'the page is as wide as the phone').toBe(viewport.width);
      expect(faults.errors).toEqual([]);
    });
  });
}
