import assert from 'node:assert/strict';
import type { GameAcceptanceGolden } from '../../src/games/types.ts';
import { classify, describe, type SweepRun } from './sweep-plan.ts';

const golden: GameAcceptanceGolden = {
  regions: { maincpu: 'r1' },
  checkpoints: { title: { video: 'v1', state: 's1' }, play: { video: 'v2', state: 's2' } },
  audio: { writes: 1000, nonzeroWrites: 900, writeHash: 'w', pcmHash: 'p', rms: 0.1 },
};
const run = (change: (result: GameAcceptanceGolden) => void, extra: Partial<SweepRun> = {}): SweepRun => {
  const result = structuredClone(golden);
  change(result);
  return { key: 'dkong', result, golden, durationMs: 1000, ...extra };
};

assert.deepEqual(classify(run(() => {})), { key: 'dkong', class: 'unchanged' });
assert.equal(classify({ key: 'dkong', golden, durationMs: 5, error: 'RangeError: x' }).class, 'failed', 'no result is a failure');
assert.equal(classify({ key: 'dkong', durationMs: 5, result: golden }).class, 'failed', 'no golden to compare');

// The worst change decides: a picture over state over sound.
const video = classify(run(result => { result.checkpoints.play!.video = 'x'; result.checkpoints.play!.state = 'y'; result.audio.writes = 990; }));
assert.deepEqual(video, { key: 'dkong', class: 'video', checkpoints: ['play'], writes: -10 });
assert.deepEqual(classify(run(result => { result.checkpoints.title!.state = 'y'; })), { key: 'dkong', class: 'state', checkpoints: ['title'] });

// Sound: the count or the level is a change; the same writes at other times are stamps.
assert.deepEqual(classify(run(result => { result.audio.writes = 1012; result.audio.writeHash = 'z'; })), { key: 'dkong', class: 'audio', writes: 12 });
assert.deepEqual(classify(run(result => { result.audio.rms = 0.05; result.audio.pcmHash = 'z'; })), { key: 'dkong', class: 'audio', rmsDb: -6.02 });
assert.deepEqual(classify(run(result => { result.audio.writeHash = 'z'; result.audio.pcmHash = 'q'; result.audio.rms = 0.1003; })),
  { key: 'dkong', class: 'stamps' }, 'a level within rounding with every write still there');
assert.deepEqual(classify(run(result => { result.regions.maincpu = 'r2'; })), { key: 'dkong', class: 'regions', detail: 'maincpu' });

// A slow run is noted, never failed.
const slow = classify(run(() => {}, { emulatedFps: 40, minimumFps: 55 }));
assert.deepEqual(slow, { key: 'dkong', class: 'unchanged', slow: true });
assert.match(describe(slow), /below its fps threshold/);
assert.match(describe(video), /^VIDEO\s+dkong\s+checkpoints play\s+writes -10$/);

// Work (#314): a rise past the gate's tolerance with every fingerprint the
// golden's is its own class; a fall is noted; under a worse class it rides along.
const counts = (rounds: number, timers = 20_000) => ({
  contract: 'dkong',
  checkpoints: { 600: { cycles: { maincpu: 1_000_000 }, rounds, timers, handlerCalls: 0, interpreted: 0, streams: {}, interpretedByName: {} } },
});
const workRun = (rounds: number, timers?: number, change: (result: GameAcceptanceGolden) => void = () => {}) => {
  const base = run(change, { recordedWork: counts(100_000) });
  return { ...base, result: { ...base.result!, work: counts(rounds, timers) } };
};
assert.deepEqual(classify(workRun(100_000)), { key: 'dkong', class: 'unchanged' });
assert.deepEqual(classify(workRun(104_000)), { key: 'dkong', class: 'unchanged' }, 'within tolerance');
const rose = classify(workRun(130_000));
assert.deepEqual(rose, { key: 'dkong', class: 'work', workRose: ['rounds at frame 600: 100,000 -> 130,000 (+30.0%)'] });
assert.match(describe(rose), /^WORK\s+dkong\s+work rose: rounds at frame 600/);
assert.deepEqual(classify(workRun(100_000, 10_000)), { key: 'dkong', class: 'unchanged', workFell: 1 });
assert.equal(classify(workRun(130_000, undefined, result => { result.checkpoints.play!.video = 'x'; })).class, 'video');
assert.equal(classify(run(() => {})).workRose, undefined, 'nothing recorded: nothing to compare');

console.log('sweep-plan.spec: ok');

// MAME's gate (#311): a frame that matched MAME and no longer does, with
// every golden fingerprint the same, is its own class; under a moved picture
// it rides along.
const mameGate = {
  contract: 'dkong', mame: '0.289', picture: { rotate: 0, scale: 1, offset: 0 },
  frames: { 300: { picture: 'a', ram: 'b' }, 600: { picture: 'c', ram: 'd' } },
};
const mameRun = (measured: Record<string, { picture?: string; ram?: string }>, change: (result: GameAcceptanceGolden) => void = () => {}) => {
  const base = run(change, { mameGate });
  return { ...base, result: { ...base.result!, mame: measured } };
};
assert.deepEqual(classify(mameRun(mameGate.frames)), { key: 'dkong', class: 'unchanged' });
const away = classify(mameRun({ 300: { picture: 'a', ram: 'b' }, 600: { picture: 'c', ram: 'x' } }));
assert.deepEqual(away, { key: 'dkong', class: 'mame', mameMoved: ['ram 600'] });
assert.match(describe(away), /^MAME\s+dkong\s+away from MAME: ram 600/);
const withVideo = classify(mameRun({}, result => { result.checkpoints.play!.video = 'x'; }));
assert.equal(withVideo.class, 'video');
assert.deepEqual(withVideo.mameMoved, ['picture 300', 'ram 300', 'picture 600', 'ram 600']);
