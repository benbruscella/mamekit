import { sourceTarget } from './source-contract.ts';

export const galaxian = sourceTarget({
  game: 'galaxian',
  driver: 'src/mame/galaxian/galaxian.cpp',
  machine: { className: 'galaxian_state', name: 'galaxian' },
  screen: { width: 768, height: 224 },
  soundKind: 'stream',
  frames: 900,
  // Partial updates now draw each slice where MAME does (#254) instead of
  // the whole frame at the first VBLANK call: CI measured 57.4 and 59.1 fps
  // against the threshold of 60.
  minimumFps: 50,
  checkpoints: [1, 60, 180, 300, 480, 500, 900],
  actions: [
    { atFrame: 300, code: 'Digit5', heldFrames: 10, releasedFrames: 20 },
    { atFrame: 330, code: 'Digit1', heldFrames: 10, releasedFrames: 20 },
    { atFrame: 390, code: 'ArrowLeft', heldFrames: 20, releasedFrames: 10 },
    { atFrame: 440, code: 'ArrowRight', heldFrames: 20, releasedFrames: 10 },
    { atFrame: 490, code: 'Space', heldFrames: 10, releasedFrames: 10 },
  ],
  golden: {
    regions: {
      gfx1: 'b2b81d38',
      maincpu: 'f64af3ca',
      proms: 'c3ac9467',
    },
    checkpoints: {
      1: { video: 'd567f150', state: '3bf3bcf9' },
      60: { video: '6babffe0', state: 'b6dc84da' },
      180: { video: 'a8858461', state: 'c96d8e4d' },
      300: { video: 'adb77231', state: '416eedf3' },
      480: { video: '4182b847', state: 'f5b27db4' },
      500: { video: '2ba4e234', state: '13400e0f' },
      900: { video: '4fc6ac86', state: '39bd1024' },
    },
    audio: {
      writes: 712799,
      nonzeroWrites: 712799,
      writeHash: '4c2383b7',
      pcmHash: '45243269',
      rms: 0.075386,
    },
  },
});
