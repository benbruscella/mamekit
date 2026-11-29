import { sourceTarget } from './source-contract.ts';

export const carnival = sourceTarget({
  game: 'carnival',
  driver: 'src/mame/sega/vicdual.cpp',
  machine: { className: 'carnival_state', name: 'carnival' },
  screen: { width: 256, height: 224 },
  soundKind: 'stream',
  minimumAudioRms: 0.05,
  actions: [
    // Vic Dual resets the main CPU on a coin edge. Let that real reset and
    // 70 ms coin-status window finish before asking the restarted game to run.
    { atFrame: 300, code: 'Digit5', heldFrames: 10, releasedFrames: 300 },
    { atFrame: 700, code: 'Digit1', heldFrames: 10, releasedFrames: 100 },
    { atFrame: 900, code: 'ArrowRight', heldFrames: 120, releasedFrames: 20 },
    { atFrame: 1100, code: 'Space', heldFrames: 30, releasedFrames: 20 },
  ],
  golden: {
    regions: {
      audiocpu: '0dbaa2b0',
      maincpu: 'ad236ab1',
      proms: 'f0084d80',
      user1: '9617d796',
    },
    checkpoints: {
      1: { video: 'f7e6ac81', state: 'c9715aee' },
      60: { video: '04aa26ef', state: 'c8958b3e' },
      180: { video: '6e0bd346', state: 'c36308c5' },
      300: { video: '3e7b8941', state: '10722239' },
      600: { video: '9de6e110', state: 'ba4db74f' },
      900: { video: '202cbbcf', state: '5ab79c70' },
      1200: { video: '16f1a92b', state: 'd86fc409' },
    },
    audio: {
      writes: 959999,
      nonzeroWrites: 959997,
      writeHash: '05c730fd',
      pcmHash: '5d98261c',
      rms: 0.100836,
    },
  },
});
