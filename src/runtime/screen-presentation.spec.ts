import assert from 'node:assert/strict';
import { fitScreenBox, gapProfile, planPresentation } from './screen-presentation.ts';

const base = { pixelRatio: 1, crt: false, linesVertical: false, linesReversed: false };

// Crisp: the largest whole multiple that fits, worked out per axis, so a 4:3
// SNES picture (512 dots across, 225 lines) is not held to one number.
assert.deepEqual(
  planPresentation({ ...base, width: 512, height: 225, cssWidth: 1200, cssHeight: 900 }),
  { width: 1024, height: 900, gap: [] });
// Device pixels, not CSS pixels: a high-DPI display takes a larger multiple.
assert.deepEqual(
  planPresentation({ ...base, width: 256, height: 240, cssWidth: 960, cssHeight: 900, pixelRatio: 2 }),
  { width: 256 * 7, height: 240 * 7, gap: [] });
// Never below the frame itself: a box smaller than the picture, and a vector
// frame already near display size, are left to the browser.
assert.deepEqual(
  planPresentation({ ...base, width: 256, height: 240, cssWidth: 128, cssHeight: 120 }),
  { width: 256, height: 240, gap: [] });
assert.deepEqual(
  planPresentation({ ...base, width: 1045, height: 789, cssWidth: 1200, cssHeight: 900 }),
  { width: 1045, height: 789, gap: [] });
// A vector monitor's frame is a drawing of the beam, not dots: it is never
// enlarged blockily, and has no raster lines to put gaps between.
for (const crt of [false, true]) {
  assert.deepEqual(
    planPresentation({ ...base, crt, vector: true, width: 581, height: 401, cssWidth: 1200, cssHeight: 900, pixelRatio: 2 }),
    { width: 581, height: 401, gap: [] });
}
// An exact multiple is taken whole despite the division's rounding.
assert.equal(planPresentation({ ...base, width: 256, height: 240, cssWidth: 768, cssHeight: 720 }).height, 720);

// CRT: source resolution along each line, whole rows down the screen, and the
// last rows of each line darkened.
const crt = planPresentation({ ...base, crt: true, width: 256, height: 240, cssWidth: 1200, cssHeight: 900 });
assert.equal(crt.width, 256);
assert.equal(crt.height, 240 * 3);
assert.equal(crt.gap.length, 3);
assert.equal(crt.gap[0], 0, 'the beam lights the top of its line fully');
assert.ok(crt.gap[2]! > 0.3, 'and the bottom of it is the gap');

// A rotated monitor's lines run down the display: the rows are columns.
const vertical = planPresentation({
  ...base, crt: true, linesVertical: true, width: 224, height: 288, cssWidth: 700, cssHeight: 900,
});
assert.equal(vertical.width, 224 * 3);
assert.equal(vertical.height, 288);
assert.equal(vertical.gap.length, 3);
// Turned the other way, the gap leads.
const reversed = planPresentation({
  ...base, crt: true, linesVertical: true, linesReversed: true, width: 224, height: 288, cssWidth: 700, cssHeight: 900,
});
assert.deepEqual(reversed.gap, [...vertical.gap].reverse());

// Small screens: under three device pixels a line the gaps fade, and at two
// they are gone, so a small window shows no stripy interference.
const strength = (cssHeight: number): number => Math.max(0, ...planPresentation({
  ...base, crt: true, width: 256, height: 240, cssWidth: 1200, cssHeight,
}).gap);
assert.equal(strength(480), 0);
assert.equal(strength(360), 0);
assert.ok(strength(600) > 0 && strength(600) < strength(720));
assert.ok(strength(720) > 0.3 && strength(1440) > 0.3);
assert.deepEqual(gapProfile(1, 1), []);
assert.deepEqual(gapProfile(4, 0), []);

// The screen fills the space it is given at its shape, whichever side binds.
assert.deepEqual(fitScreenBox(4 / 3, 2000, 900), { width: 1200, height: 900 });
assert.deepEqual(fitScreenBox(4 / 3, 800, 900), { width: 800, height: 600 });
assert.deepEqual(fitScreenBox(3 / 4, 2000, 900), { width: 675, height: 900 });
