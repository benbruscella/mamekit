import assert from 'node:assert/strict';
import { computeGlowParams, ScreenGlow, type GlowContext2D, type GlowSurface } from './screen-glow.ts';

interface CallRecord {
  op: string;
  composite: string;
  alpha: number;
  filter?: string;
  fillStyle?: string;
}

function mockSurface(width: number, height: number): { surface: GlowSurface; calls: CallRecord[] } {
  const calls: CallRecord[] = [];
  const ctx: GlowContext2D = {
    fillStyle: '#000',
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    imageSmoothingEnabled: false,
    filter: 'none',
    save() { calls.push({ op: 'save', composite: this.globalCompositeOperation, alpha: this.globalAlpha }); },
    restore() { calls.push({ op: 'restore', composite: this.globalCompositeOperation, alpha: this.globalAlpha }); },
    fillRect() {
      calls.push({
        op: 'fillRect',
        composite: this.globalCompositeOperation,
        alpha: this.globalAlpha,
        fillStyle: typeof this.fillStyle === 'string' ? this.fillStyle : 'gradient',
      });
    },
    clearRect() { calls.push({ op: 'clearRect', composite: this.globalCompositeOperation, alpha: this.globalAlpha }); },
    drawImage() {
      calls.push({
        op: 'drawImage',
        composite: this.globalCompositeOperation,
        alpha: this.globalAlpha,
        filter: this.filter,
      });
    },
    createRadialGradient() {
      return { addColorStop() {} } as unknown as CanvasGradient;
    },
  };
  return {
    calls,
    surface: {
      width,
      height,
      getContext: () => ctx,
    },
  };
}

// 1. Parameter scaling stays bounded and distinct between vector and raster CRTs.
const vectorParams = computeGlowParams(800, 600, true);
const rasterParams = computeGlowParams(800, 600, false);
assert.ok(vectorParams.decayAlpha > 0 && vectorParams.decayAlpha < 1, 'vector persistence decays between frames');
assert.equal(rasterParams.decayAlpha, 1, 'raster glow has no inter-frame trail');
assert.ok(vectorParams.innerAlpha > rasterParams.innerAlpha, 'vector bloom is brighter than raster halation');
assert.ok(vectorParams.outerBlurPx > vectorParams.innerBlurPx, 'outer halo is wider than inner bloom');

// 2. Vector presenter seeds solid black on frame 1, decays on frame 2, and resets on clear().
const trails: { calls: CallRecord[]; surface: GlowSurface }[] = [];
const glow = new ScreenGlow((w, h) => {
  const created = mockSurface(w, h);
  trails.push(created);
  return created.surface;
});
const display = mockSurface(640, 480);
const displayCtx = display.surface.getContext('2d')!;

glow.presentVector(displayCtx, { id: 'frame1' }, 640, 480);
assert.equal(trails.length, 1, 'persistence buffer allocated once');
assert.equal(trails[0]!.calls.find(c => c.op === 'fillRect')?.fillStyle, '#000', 'first frame clears solid black');
assert.ok(trails[0]!.calls.some(c => c.op === 'drawImage' && c.composite === 'lighter'), 'beam adds into persistence buffer');

trails[0]!.calls.length = 0;
glow.presentVector(displayCtx, { id: 'frame2' }, 640, 480);
assert.match(trails[0]!.calls.find(c => c.op === 'fillRect')?.fillStyle ?? '', /^rgba\(0,0,0,0\./,
  'subsequent frames decay previous phosphor rather than erasing it');

// Two additive blur passes + vignette land on the display canvas.
const bloomDraws = display.calls.filter(c => c.op === 'drawImage' && c.composite === 'lighter');
assert.ok(bloomDraws.length >= 4, 'two additive bloom draws per presented frame');
assert.ok(bloomDraws.every(c => c.filter?.startsWith('blur(')), 'bloom draws use blur filter');
assert.ok(display.calls.some(c => c.op === 'fillRect' && c.fillStyle === 'gradient'), 'subtle glass vignette drawn');

// Clear wipes persistence so the next frame starts fresh without ghost trails.
trails[0]!.calls.length = 0;
glow.clear();
assert.equal(trails[0]!.calls.find(c => c.op === 'fillRect')?.fillStyle, '#000', 'clear fills black');
trails[0]!.calls.length = 0;
glow.presentVector(displayCtx, { id: 'frame3' }, 640, 480);
assert.equal(trails[0]!.calls.find(c => c.op === 'fillRect')?.fillStyle, '#000', 'first frame after clear resets cleanly');

// 3. Raster glow layers additive halation and vignette without disturbing persistence.
display.calls.length = 0;
glow.applyRasterGlow(displayCtx, { id: 'raster' }, 640, 480);
const rasterBlooms = display.calls.filter(c => c.op === 'drawImage' && c.composite === 'lighter');
assert.equal(rasterBlooms.length, 2, 'raster glow runs inner + outer additive halation');
assert.ok(display.calls.some(c => c.op === 'fillRect' && c.fillStyle === 'gradient'), 'raster glow adds vignette');

console.log('screen-glow.spec: vector persistence, dual-pass bloom, and CRT halation passed');
