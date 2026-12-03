import { sourceTarget } from './source-contract.ts';

export const jumpbug = sourceTarget({
  game: 'jumpbug',
  driver: 'src/mame/galaxian/galaxian.cpp',
  machine: { className: 'galaxian_state', name: 'jumpbug' },
  screen: { width: 768, height: 224 },
  soundKind: 'stream',
  frames: 1200,
  minimumFps: 45,
  checkpoints: [1, 60, 180, 300, 600, 900, 1200],
  actions: [
    { atFrame: 300, code: 'Digit5', heldFrames: 10, releasedFrames: 20 },
    { atFrame: 330, code: 'Digit1', heldFrames: 10, releasedFrames: 20 },
    { atFrame: 600, code: 'ArrowRight', heldFrames: 120, releasedFrames: 20 },
    { atFrame: 780, code: 'Space', heldFrames: 30, releasedFrames: 20 },
  ],
  golden: {
    regions: {
      gfx1: '44240cbe',
      maincpu: '78ffa1b8',
      proms: '6a0c7d87',
    },
    checkpoints: {
      1: { video: '80c6e981', state: 'ec0468f5' },
      60: { video: '9dbaf643', state: 'ac46d730' },
      180: { video: 'c24b65d1', state: 'c28a0e3d' },
      300: { video: 'f1865c7f', state: '6e9e5d50' },
      600: { video: 'cdb79f08', state: 'bbbc11cf' },
      900: { video: 'a1a37b19', state: '5b1159f5' },
      1200: { video: '18f71a0c', state: '8a6c4fda' },
    },
    audio: {
      writes: 950399,
      nonzeroWrites: 950397,
      writeHash: 'b73f9950',
      pcmHash: '9f691c15',
      rms: 0.182235,
    },
  },
});
