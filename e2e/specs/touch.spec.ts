// A phone through the real app: the touch panel (issue #355).
//
// The unit spec covers what a machine's bindings plan and where it all goes.
// This proves the page delivers it: real touches, sent as Chromium's own touch
// events rather than calls into the app, reaching the port bytes the board
// reads, with the picture and the panel inside the glass and not over each
// other. One machine per shape of panel is enough; none is special to the app.

import { devices, expect, test, type CDPSession, type Page } from '@playwright/test';
import { contractFor, loadContracts } from '../support/contracts.ts';
import { bootGame } from '../support/game.ts';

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
        const zone = page.locator('[data-touch-zone=left]');
        const [x, y] = await zone.count() ? await middle(page, '[data-touch-zone=left]') : [0, 0];
        const lever = await page.evaluate(() => (window as unknown as App).mamekit.config.bindings
          .filter(b => (b.player ?? 1) === 1).map(b => b.type ?? '').find(type => /^IPT_JOYSTICK(LEFT)?_LEFT$/.test(type)));
        if (await page.locator('[data-touch-stick=left]').count() && lever) {
          // A lean, a slide straight across to the other side, and a button
          // under the other thumb while it is held.
          const right = lever.replace(/LEFT$/, 'RIGHT');
          await touch([x, y]);
          await touch([x - 45, y]);
          await step(page);
          expect(await held(page, lever), 'leaning left').toBe(true);
          await shot('leaning');
          await touch([x + 45, y]);
          await step(page);
          expect(await held(page, lever), 'slid across').toBe(false);
          expect(await held(page, right), 'leaning right').toBe(true);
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
        await page.touchscreen.tap(viewport.width / 2, 20);
        await expect(page.locator('[data-deck]')).toBeHidden();
        expect(faults.errors).toEqual([]);
      });
    }
  });
}
