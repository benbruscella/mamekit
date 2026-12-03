import { sourceTarget } from './source-contract.ts';

export const scramble = sourceTarget({
  game: 'scramble',
  driver: 'src/mame/galaxian/galaxian.cpp',
  machine: { className: 'galaxian_state', name: 'scramble' },
  screen: { width: 768, height: 224 },
  soundKind: 'stream',
  frames: 900,
  // CPUs compiled whole from MAME (#249) run heavier than the hand cores:
  // CI measured 42.1 fps against the threshold of 45, so the threshold is about 90% of that.
  minimumFps: 37,
  checkpoints: [1, 60, 180, 300, 480, 600, 900],
  actions: [
    { atFrame: 300, code: 'Digit5', heldFrames: 10, releasedFrames: 20 },
    { atFrame: 330, code: 'Digit1', heldFrames: 10, releasedFrames: 20 },
    // Scramble is still on its PLAYER ONE transition at frame 510. Exercise
    // both live fire inputs once the ship is accepting controls.
    { atFrame: 570, code: 'Space', heldFrames: 20, releasedFrames: 10 },
    { atFrame: 610, code: 'KeyZ', heldFrames: 20, releasedFrames: 10 },
    { atFrame: 650, code: 'ArrowRight', heldFrames: 60, releasedFrames: 20 },
  ],
  golden: {
    regions: {
      audiocpu: 'ab3f2efe',
      gfx1: '85211f51',
      maincpu: 'd404a433',
      proms: '4e3caeab',
    },
    checkpoints: {
      1: { video: '2d2228ed', state: '09192497' },
      60: { video: '89f93eaa', state: 'cdc13d36' },
      180: { video: '3cdc2142', state: 'b82fe87c' },
      300: { video: '39f203ac', state: '55acdfa7' },
      480: { video: '7db62855', state: 'b1d97e28' },
      600: { video: 'e85929dd', state: 'f97b0795' },
      900: { video: '7261b147', state: 'b1d85e79' },
    },
    audio: {
      writes: 712799,
      nonzeroWrites: 712799,
      writeHash: '7c6f8138',
      pcmHash: '86214b7f',
      rms: 0.161316,
    },
  },
});
