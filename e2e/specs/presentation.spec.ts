// How the screen is shown, through the real app.
//
// The emulated frame is the same whichever way it is enlarged, so the Node
// contracts cannot see any of this. The shell enlarges the native frame into
// the `[data-screen]` canvas before the browser scales that canvas to the
// page (src/runtime/screen-presentation.ts): by whole multiples for the crisp
// default, and by whole rows per raster line, at source resolution along the
// line, for the CRT look. Galaxian is the default because its monitor is
// rotated, which is the case the raster lines are easiest to get wrong in,
// and its ROM set needs no other.

import { expect, test } from '@playwright/test';
import { contractFor } from '../support/contracts.ts';
import { bootGame } from '../support/game.ts';

const game = process.env.MAMEKIT_E2E_GAMES?.split(',')[0]?.trim() || 'galaxian';

interface Shown {
  canvas: [number, number];
  frame: [number, number];
  box: [number, number];
  rotated: boolean;
  vector: boolean;
  lit: number;
  dark: number;
}

/** The screen canvas, the native frame behind it, and how much of it is lit. */
async function shown(page: import('@playwright/test').Page): Promise<Shown> {
  return page.evaluate(() => {
    const mamekit = (window as unknown as {
      mamekit: { screenFrame: HTMLCanvasElement; config: { board: { screen: { rotate: number; vector?: true } } } };
    }).mamekit;
    const canvas = document.querySelector('canvas[data-screen]') as HTMLCanvasElement;
    const box = canvas.getBoundingClientRect();
    const pixels = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
    let lit = 0;
    let dark = 0;
    for (let index = 0; index < pixels.length; index += 4) {
      if (pixels[index]! + pixels[index + 1]! + pixels[index + 2]! > 0) lit++; else dark++;
    }
    const rotate = mamekit.config.board.screen.rotate;
    return {
      canvas: [canvas.width, canvas.height],
      frame: [mamekit.screenFrame.width, mamekit.screenFrame.height],
      box: [box.width, box.height],
      rotated: rotate === 90 || rotate === 270,
      vector: mamekit.config.board.screen.vector === true,
      lit,
      dark,
    };
  });
}

test.describe(`${game} screen presentation`, () => {
  test('is crisp by default, and CRT when asked, and remembers which', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 1100 });
    const contract = contractFor(game);
    const faults = await bootGame(page, contract, { qa: true });
    await page.evaluate(() => {
      try { localStorage.removeItem('mamekit:scanlines'); } catch { /* not kept */ }
    });
    await page.reload();
    await page.waitForFunction(() => Boolean((window as unknown as { mamekit?: unknown }).mamekit), undefined, { timeout: 60_000 });
    await page.evaluate(() => (window as unknown as { mamekit: { step(n: number): void } }).mamekit.step(300));

    // Crisp: a whole multiple of the native frame on each axis, the largest
    // that fits the box in device pixels.
    const crisp = await shown(page);
    const ratio = await page.evaluate(() => devicePixelRatio);
    for (const axis of crisp.vector ? [] : [0, 1] as const) {
      const multiple = crisp.canvas[axis] / crisp.frame[axis];
      expect(Number.isInteger(multiple), `axis ${axis}: ${crisp.canvas[axis]} over ${crisp.frame[axis]}`).toBe(true);
      expect(multiple).toBe(Math.max(1, Math.floor(crisp.box[axis] * ratio / crisp.frame[axis] + 1e-6)));
    }
    expect(crisp.lit, 'the frame reached the screen').toBeGreaterThan(0);

    // A vector monitor has neither dots nor raster lines: its frame is left
    // to the browser's smoothing, and it is offered no CRT look.
    if (crisp.vector) {
      expect(crisp.canvas).toEqual(crisp.frame);
      await expect(page.locator('[data-crt-toggle]')).toHaveCount(0);
      expect(faults.errors).toEqual([]);
      return;
    }

    // CRT: source resolution along each raster line, whole rows across them.
    const toggle = page.locator('[data-crt-toggle]');
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    const crt = await shown(page);
    const along = crt.rotated ? 1 : 0;
    const acrossLines = crt.rotated ? 0 : 1;
    expect(crt.canvas[along]).toBe(crt.frame[along]);
    expect(crt.canvas[acrossLines]).toBe(crisp.canvas[acrossLines]);
    // The frame is still there without another one being drawn (the machine
    // is parked under ?qa=1), and the screen kept its shape on the page.
    expect(crt.lit, 'switching modes kept the picture').toBeGreaterThan(0);
    expect(crt.box[0] / crt.box[1]).toBeCloseTo(crisp.box[0] / crisp.box[1], 2);

    // The choice is kept under the key the Scanlines toggle used.
    expect(await page.evaluate(() => localStorage.getItem('mamekit:scanlines'))).toBe('1');
    await page.reload();
    await page.waitForFunction(() => Boolean((window as unknown as { mamekit?: unknown }).mamekit), undefined, { timeout: 60_000 });
    await expect(page.locator('[data-crt-toggle]')).toHaveAttribute('aria-pressed', 'true');
    await page.locator('[data-crt-toggle]').click();
    await expect(page.locator('[data-crt-toggle]')).toHaveAttribute('aria-pressed', 'false');
    expect(faults.errors).toEqual([]);
  });
});
