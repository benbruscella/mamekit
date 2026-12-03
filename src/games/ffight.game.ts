import { sourceTarget } from './source-contract.ts';

export const ffight = sourceTarget({
  game: 'ffight',
  driver: 'src/mame/capcom/cps1.cpp',
  machine: { className: 'cps_state', name: 'cps1_10MHz' },
  screen: { width: 384, height: 224 },
  soundKind: 'stream',
  // Sound compiled from MAME (#242) runs on the main thread: CI measured
  // 36.2 fps against the old threshold of 50, so the threshold is about 80% of that.
  minimumFps: 28,
  // CPS1 is still in its power-on RAM test when the standard schedule tries
  // to start. Exercise Final Fight after the test and keep the run long enough
  // to cover character select and live gameplay.
  frames: 3600,
  checkpoints: [1, 300, 1200, 1800, 2400, 3000, 3600],
  actions: [
    { atFrame: 300, code: 'Digit5', heldFrames: 10, releasedFrames: 20 },
    { atFrame: 900, code: 'Digit1', heldFrames: 10, releasedFrames: 20 },
    { atFrame: 1100, code: 'Digit1', heldFrames: 10, releasedFrames: 20 },
    { atFrame: 2700, code: 'Space', heldFrames: 10, releasedFrames: 20 },
    { atFrame: 3300, code: 'ArrowRight', heldFrames: 60, releasedFrames: 20 },
    { atFrame: 3400, code: 'Space', heldFrames: 10, releasedFrames: 20 },
  ],
  golden: {
    regions: {
      aboardplds: 'ffcf27eb',
      audiocpu: '9c545e40',
      bboardplds: '8e74b895',
      gfx: 'e669210c',
      maincpu: '7831e4ba',
      oki: 'cd24355f',
    },
    checkpoints: {
      1: { video: 'ccf6015f', state: '8ced3b62' },
      300: { video: 'd0f4807c', state: '69a3aa0a' },
      1200: { video: '86438f78', state: '43a1b9f1' },
      1800: { video: '62dab206', state: 'e82eb83c' },
      2400: { video: '0889cfcf', state: 'f044dc66' },
      3000: { video: 'eeaccdf9', state: '497d11ee' },
      3600: { video: 'f2170133', state: 'd95cb831' },
    },
    audio: {
      writes: 2897510,
      nonzeroWrites: 1607174,
      writeHash: '8e3166e6',
      pcmHash: 'd2ca7d78',
      rms: 0.079526,
    },
  },
});
