import { sourceTarget } from './source-contract.ts';

export const junofrst = sourceTarget({
  game: 'junofrst',
  driver: 'src/mame/konami/junofrst.cpp',
  machine: { className: 'junofrst_state', name: 'junofrst' },
  screen: { width: 768, height: 224 },
  soundKind: 'stream',
  frames: 1200,
  minimumFps: 45,
  checkpoints: [1, 60, 300, 480, 720, 1200],
  actions: [
    { atFrame: 480, code: 'Digit5', heldFrames: 10, releasedFrames: 20 },
    { atFrame: 510, code: 'Digit1', heldFrames: 10, releasedFrames: 20 },
    { atFrame: 720, code: 'ArrowRight', heldFrames: 60, releasedFrames: 20 },
    { atFrame: 840, code: 'Space', heldFrames: 20, releasedFrames: 20 },
  ],
  audioRequirements: [{
    // The DAC's own stream, before the mix: the sound CPU's writes are what
    // move it, so the gate is how many different levels it reached, not
    // whether it is non-zero (an idle DAC holds one constant level).
    method: 'dac.stream',
    fromFrame: 120,
    minimumNonzeroWrites: 100,
    minimumDistinctValues: 16,
  }],
  golden: {
    regions: {
      audiocpu: '235a2893',
      blitrom: '7fc240e9',
      maincpu: '47842aab',
      mcu: 'd0fa5d5f',
    },
    checkpoints: {
      1: { video: '9dbaf643', state: '5d2e7932' },
      60: { video: 'c13f706c', state: '4f43f319' },
      300: { video: '25faa70f', state: '7e6200bc' },
      480: { video: '7cdc15a8', state: '4904cb63' },
      720: { video: '4d477a7a', state: 'f3fc91a5' },
      1200: { video: '7d7e3c93', state: '4b6c4577' },
    },
    audio: {
      writes: 1900798,
      nonzeroWrites: 1900794,
      writeHash: 'd4d11251',
      pcmHash: '09e176f2',
      rms: 0.324541,
    },
  },
});
