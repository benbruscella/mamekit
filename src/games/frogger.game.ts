import { sourceTarget } from './source-contract.ts';

export const frogger = sourceTarget({
  game: 'frogger',
  driver: 'src/mame/galaxian/galaxian.cpp',
  machine: { className: 'galaxian_state', name: 'frogger' },
  screen: { width: 768, height: 224 },
  soundKind: 'stream',
  frames: 900,
  minimumFps: 45,
  checkpoints: [1, 60, 180, 300, 480, 600, 900],
  actions: [
    { atFrame: 300, code: 'Digit5', heldFrames: 10, releasedFrames: 20 },
    { atFrame: 330, code: 'Digit1', heldFrames: 10, releasedFrames: 20 },
    { atFrame: 390, code: 'ArrowUp', heldFrames: 30, releasedFrames: 20 },
    { atFrame: 450, code: 'ArrowRight', heldFrames: 30, releasedFrames: 20 },
  ],
  golden: {
    regions: {
      audiocpu: '2d4299f9',
      gfx1: '29b93069',
      maincpu: '0bd0d96c',
      proms: '413703bf',
    },
    checkpoints: {
      1: { video: 'd6b0b61e', state: '12da13df' },
      60: { video: 'f1f9a414', state: '4e2e2274' },
      180: { video: '7baa63e7', state: 'f813b01d' },
      300: { video: '9716464c', state: '30c816d4' },
      480: { video: 'b8d28630', state: '0bfd2c80' },
      600: { video: '7b4c9164', state: '0d41e1a5' },
      900: { video: 'fda47fad', state: '3c3944ed' },
    },
    audio: {
      writes: 712799,
      nonzeroWrites: 712799,
      writeHash: 'e1075183',
      pcmHash: 'f15c32e6',
      rms: 0.067586,
    },
  },
});
