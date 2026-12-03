import { sourceTarget } from './source-contract.ts';

export const sf2ce = sourceTarget({
  game: 'sf2ce',
  driver: 'src/mame/capcom/cps1.cpp',
  machine: { className: 'cps_state', name: 'cps1_12MHz' },
  screen: { width: 384, height: 224 },
  soundKind: 'stream',
  // Issue #77: wired-hot handler codegen (bus handlers, tile-info callbacks)
  // took this board from 48 to ~97 fps in Node, and this threshold watches that
  // gain. It is deliberately well under real time rather than at it: this is
  // the slowest CPS1 contract, and a hosted runner's throughput varies far
  // more than the margin a 50 fps threshold leaves. Measured on main across four
  // CI runs of identical code, sf2ce took 67.1s, 67.4s, 85.7s and 86.9s -- a
  // 30% spread, or roughly 49 to 64 fps, so a 50 fps threshold sits *inside* the
  // observed range and fails on runner luck alone. It did: the same commit
  // both failed at 49.8 fps and passed on re-run. That is why fps only warns
  // now, and the deterministic work count is the gate (#314).
  // sf2 is the next closest (61.4s to 79.7s on the same runs).
  // Sound compiled from MAME (#242) runs on the main thread: CI measured
  // 30.1 fps against the old threshold of 40, so the threshold is about 80% of that.
  minimumFps: 24,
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
      audiocpu: 'aa925e71',
      bboardplds: '6a5ff316',
      cboardplds: '2da84956',
      gfx: '1616e9ad',
      maincpu: '06d02579',
      oki: '6cfffb11',
    },
    checkpoints: {
      1: { video: 'ccf6015f', state: '3bd90db2' },
      300: { video: 'd3cbe1c7', state: '2660f384' },
      1200: { video: '7897b1bf', state: 'ac9bab60' },
      1800: { video: 'f33459f3', state: 'e315450c' },
      2400: { video: '471cec5e', state: 'aee51059' },
      3000: { video: 'f2fd5694', state: 'e15a1404' },
      3600: { video: '4c4cdc16', state: 'e63ec383' },
    },
    audio: {
      writes: 2897510,
      nonzeroWrites: 2178013,
      writeHash: '7f8ab799',
      pcmHash: '24fea573',
      rms: 0.079896,
    },
  },
});
