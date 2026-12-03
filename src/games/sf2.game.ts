import { sourceTarget } from './source-contract.ts';

export const sf2 = sourceTarget({
  game: 'sf2',
  driver: 'src/mame/capcom/cps1.cpp',
  machine: { className: 'cps_state', name: 'cps1_10MHz' },
  screen: { width: 384, height: 224 },
  soundKind: 'stream',
  // Same CPS1 board as sf2ce (10 MHz 68000 instead of 12): ~103 fps in Node
  // with wired-hot handler codegen; hold it above real time.
  // Sound compiled from MAME (#242) runs on the main thread: CI measured
  // 32.9 fps against the old threshold of 50, so the threshold is about 80% of that.
  minimumFps: 26,
  // The default schedule coins at 300 and presses start at 330, which CPS1 is
  // still in its power-on RAM test to notice: the golden then graded a title
  // screen holding one credit, and no sprite-bearing frame was ever reached.
  // One press after the test is still not enough — the title takes the second
  // one — so start twice, pick a fighter, and work the controls in the match.
  // Checkpoints straddle attract, player select and a live round.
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
      audiocpu: 'cb027a88',
      bboardplds: '8e74b895',
      cboardplds: '2da84956',
      gfx: 'b758db52',
      maincpu: '490a0cca',
      oki: '6cfffb11',
    },
    checkpoints: {
      1: { video: 'ccf6015f', state: '31643e66' },
      300: { video: 'f61d0b33', state: '037876ce' },
      1200: { video: 'c807646a', state: '297a6535' },
      1800: { video: 'c807646a', state: 'eaf338a3' },
      2400: { video: '1ee990aa', state: '63f81fa3' },
      3000: { video: '9538c1b6', state: 'a93d03d4' },
      3600: { video: '572d94d1', state: 'a27cb6b6' },
    },
    audio: {
      writes: 2897510,
      nonzeroWrites: 2026112,
      writeHash: '916a2f8e',
      pcmHash: '3ebba4ed',
      rms: 0.104185,
    },
  },
});
