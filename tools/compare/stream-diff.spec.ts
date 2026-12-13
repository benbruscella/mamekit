import assert from 'node:assert/strict';
import { compareStreams, ourStreamKeys, parseMameStreamFile, parseOurStreamFile } from './stream-diff.ts';

// A device's tag may hold dots (Time Pilot's `filter.0.0`); MAME's file has its stream id before the output.
assert.deepEqual(parseMameStreamFile('_timeplt_audio_filter.0.0.3.0.f32'), { device: 'timeplt_audio_filter.0.0', stream: 3, output: 0 });
assert.deepEqual(parseMameStreamFile('_u18.1.0.f32'), { device: 'u18', stream: 1, output: 0 });
assert.deepEqual(parseOurStreamFile('timeplt_audio_filter.0.0.0.f32'), { device: 'timeplt_audio_filter.0.0', output: 0 });
assert.deepEqual(parseOurStreamFile('timeplt_audio_ay1.2.f32'), { device: 'timeplt_audio_ay1', output: 2 });
assert.equal(parseOurStreamFile('notes.txt'), undefined);
assert.deepEqual(parseOurStreamFile('ym~1.0.f32'), { device: 'ym~1', output: 0 });
// A lone stream goes by its device; one of several by its rank among the device's own ids.
assert.deepEqual([...ourStreamKeys(['_oki.4.0.f32', '_ym.7.1.f32', '_ym.2.0.f32', '_ym.7.0.f32', 'notes.txt'])], [
  ['_oki.4.0.f32', 'oki.0'], ['_ym.7.1.f32', 'ym~1.1'], ['_ym.2.0.f32', 'ym~0.0'], ['_ym.7.0.f32', 'ym~1.0'],
]);

const wave = (length: number, scale: number, shift = 0) =>
  Float32Array.from({ length }, (_, index) => scale * Math.sin((index + shift) / 7));
// The same samples at another scale are the same stream: the gain is reported, nothing differs.
const same = compareStreams(wave(4800, 0.5), wave(4800, 2), 48_000);
assert.ok(Math.abs(same.gain - 0.25) < 1e-6);
assert.equal(same.first, undefined);
assert.ok(same.residualDb < -100);
// One sample late is a difference from the first sample that shows it.
const late = compareStreams(wave(4800, 0.5), wave(4800, 0.5, -1), 48_000);
assert.ok(late.first && late.first.index < 4, 'the first differing sample is named');
assert.ok(late.residualDb > -30);
// Silence on both sides is the same stream; one side longer is said.
const quiet = compareStreams(new Float32Array(100), new Float32Array(90), 48_000);
assert.equal(quiet.first, undefined);
assert.deepEqual(quiet.lengths, [100, 90]);
assert.equal(quiet.residualDb, -Infinity);

// A stream that parts from MAME's late is compared as it stands: a best-fit
// scale would call sample 0 different and hide where it happens.
const parted = wave(4800, 0.5);
for (let index = 2400; index < 4800; index++) parted[index] = 0;
const where = compareStreams(wave(4800, 0.5), parted, 48_000);
assert.equal(where.gain, 1);
assert.ok(where.first && where.first.index >= 2400 && where.first.index < 2410, 'the first sample that differs is where they part');

console.log('stream-diff.spec: file names, gain, first difference and silence passed');
