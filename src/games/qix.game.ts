import { sourceTarget } from './source-contract.ts';

export const qix = sourceTarget({
  game: 'qix',
  driver: 'src/mame/taito/qix.cpp',
  machine: { className: 'qix_state', name: 'qix' },
  screen: { width: 256, height: 256 },
  soundKind: 'stream',
  frames: 900,
  // CPUs compiled whole from MAME (#249) run heavier than the hand cores:
  // CI measured 22.5 fps against the threshold of 40, so the threshold is about 90% of that.
  // #278's exact timers and stream updates through the current sample cost
  // it 10% on CI (18.0 and 18.2 fps); the threshold is again about 90% (#247, 7.12).
  // With has_screen() resolved, the MC6845 runs MAME's line, HSYNC and DE
  // timers every scanline (#300): 15.6 fps on CI, so the threshold is 90% again.
  minimumFps: 14,
  checkpoints: [1, 10, 30, 60, 180, 300, 480, 600, 900],
  actions: [
    // Blank NVRAM asks for a language. Accept the highlighted default, then
    // reset as the original operator flow specifies; the NVRAM survives.
    { atFrame: 100, code: 'Digit9', heldFrames: 10, releasedFrames: 20 },
    { atFrame: 150, reset: true },
    { atFrame: 300, code: 'Digit5', heldFrames: 10, releasedFrames: 20 },
    { atFrame: 330, code: 'Digit1', heldFrames: 10, releasedFrames: 20 },
    { atFrame: 390, code: 'ArrowRight', heldFrames: 60, releasedFrames: 20 },
    { atFrame: 480, code: 'Space', heldFrames: 30, releasedFrames: 20 },
  ],
  golden: {
    regions: {
      audiocpu: 'd5071fa5',
      maincpu: 'e80d2bb9',
      videocpu: '081eb1c6',
    },
    checkpoints: {
      1: { video: '21f25028', state: '7c1f5e0e' },
      10: { video: '21f25028', state: '22cab558' },
      30: { video: '21f25028', state: '9b86f9cb' },
      60: { video: '52eb2598', state: '11678ac2' },
      180: { video: 'ce536518', state: '1edc3eec' },
      300: { video: '7b0b7216', state: '78fb0def' },
      480: { video: 'e4a8a0bd', state: '1383d626' },
      600: { video: '931ced67', state: 'cf69b79e' },
      900: { video: '451e3779', state: '7d3e176b' },
    },
    audio: {
      writes: 902577,
      nonzeroWrites: 902331,
      writeHash: '9cd8a8da',
      pcmHash: 'cb9875b6',
      rms: 0.091857,
    },
  },
});
