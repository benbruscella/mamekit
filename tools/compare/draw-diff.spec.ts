import assert from 'node:assert/strict';
import { compareDraws, parseDraws } from './draw-diff.ts';

const mame = parseDraws([
  'R 1.0 1.1 quantum',
  'G 899 :k052109 512 256 1 1 40 0 0 1',
  'D 899 prio_zoom_transpen 16 16 1a2 3 0 0 -8 40 e000 e000',
  'D 899 transpen 16 16 44 1 0 0 100 60',
  'G 900 :k052109 512 256 1 1 41 0 0 1',
  'D 900 transpen 16 16 44 1 0 0 100 60',
].join('\n'));
const ours = parseDraws([
  'G 899 - 512 256 1 1 40 0 0 1',
  'D 899 prio_zoom_transpen 16 16 1a2 3 0 0 -8 40 e000 e000',
  'D 899 transpen 16 16 44 1 0 0 100 60',
  'G 900 - 512 256 1 1 40 0 0 1',
  'D 900 transpen 16 16 44 1 0 0 100 60',
].join('\n'));
assert.equal(mame.length, 5, 'only draws are read');
const result = compareDraws(mame, ours);
assert.equal(result.frames, 2);
assert.equal(result.identical, 1, 'a tilemap named by its device on one side and not the other is the same draw');
assert.deepEqual(result.differences.map(d => [d.frame, d.index, d.counts]), [[900, 0, [2, 2]]]);
assert.match(result.differences[0]!.mame!, / 41 0 0 1$/, 'the scroll MAME drew with');
assert.match(result.differences[0]!.ours!, / 40 0 0 1$/, 'and ours, a frame old');

// MAME's frames may be ours plus an offset; a draw one side lacks is a difference too.
const shifted = compareDraws(mame.map(draw => ({ ...draw, frame: draw.frame + 2 })), ours.slice(0, 2), 2);
assert.deepEqual(shifted.differences.map(d => [d.frame, d.index, d.ours]), [[899, 2, undefined]]);

// A vector board has no pixels of MAME's to match: its display list is compared, point by point.
const beam = (intensity: number) => parseDraws(['C 10', 'W 10 6553600 13107200 ffffff 0', `W 10 9830400 13107200 ffffff ${intensity}`].join('\n'));
assert.equal(compareDraws(beam(128), beam(128)).identical, 1);
assert.deepEqual(compareDraws(beam(128), beam(96)).differences.map(d => d.index), [2], 'a line drawn at another brightness is a difference');

console.log('draw-diff.spec: parsing, per-frame comparison and offsets passed');
