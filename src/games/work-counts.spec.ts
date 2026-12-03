import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  compareWork,
  describeChange,
  gatedTotals,
  interpretedGrowth,
  pastTolerance,
  readContractWork,
  workFailure,
  workPath,
  writeContractWork,
  type ContractWork,
  type WorkCounts,
} from './work-counts.ts';

const counts = (overrides: Partial<WorkCounts> = {}): WorkCounts => ({
  cycles: { maincpu: 3_000_000, audiocpu: 400_000 },
  rounds: 100_000,
  timers: 20_000,
  handlerCalls: 50_000,
  interpreted: 10_000,
  streams: { dac: { updates: 3_000, samples: 960_000 } },
  interpretedByName: { 'dkong_state.sh_w': 9_000, 'i8035.update': 1_000 },
  ...overrides,
});
const contract = (checkpoints: Record<string, WorkCounts>): ContractWork => ({ contract: 'dkong', checkpoints });

// Every gated total, by name; the by-name interpreted counts are not among them.
assert.deepEqual([...gatedTotals(counts()).keys()], [
  'cycles.maincpu', 'cycles.audiocpu', 'rounds', 'timers', 'handlerCalls', 'interpreted',
  'streams.dac.updates', 'streams.dac.samples',
]);

// Past the tolerance only when past both 5% and the absolute floor.
assert.equal(pastTolerance(100_000, 105_000), false, 'exactly 5% is within');
assert.equal(pastTolerance(100_000, 105_001), true);
assert.equal(pastTolerance(3, 4), false, 'a small counter cannot fail on one call');
assert.equal(pastTolerance(10_000, 11_000), false, '10% but only the floor itself');
assert.equal(pastTolerance(10_000, 11_001), true);
assert.equal(pastTolerance(0, 1_001), true, 'from nothing, past the floor');
assert.equal(pastTolerance(100_000, 90_000), true, 'falls use the same tolerance');

// The same counts: nothing to report.
const recorded = contract({ 600: counts(), 1200: counts({ rounds: 200_000 }) });
assert.deepEqual(compareWork(recorded, recorded), { rises: [], falls: [], unmatched: [] });
assert.equal(workFailure('dkong', recorded, recorded), undefined);

// A rise fails and names the counter, the checkpoint and both values; a fall
// is reported only.
const measured = contract({
  600: counts({ rounds: 130_000, timers: 15_000 }),
  1200: counts({ rounds: 200_000, streams: { dac: { updates: 3_000, samples: 960_000 }, discrete: { updates: 9_000, samples: 0 } } }),
});
const comparison = compareWork(recorded, measured);
assert.deepEqual(comparison.rises, [
  { checkpoint: '600', counter: 'rounds', before: 100_000, after: 130_000 },
  { checkpoint: '1200', counter: 'streams.discrete.updates', before: 0, after: 9_000 },
]);
assert.deepEqual(comparison.falls, [{ checkpoint: '600', counter: 'timers', before: 20_000, after: 15_000 }]);
assert.equal(describeChange(comparison.rises[0]!), 'rounds at frame 600: 100,000 -> 130,000 (+30.0%)');
assert.equal(describeChange(comparison.rises[1]!), 'streams.discrete.updates at frame 1200: 0 -> 9,000 (new)');
assert.equal(describeChange(comparison.falls[0]!), 'timers at frame 600: 20,000 -> 15,000 (-25.0%)');

// A rising interpreted total names the methods that grew.
const slower = contract({
  600: counts({ interpreted: 30_000, interpretedByName: { 'dkong_state.sh_w': 9_000, 'i8035.update': 1_000, 'discrete.step': 20_000 } }),
  1200: counts({ rounds: 200_000 }),
});
assert.deepEqual(interpretedGrowth(recorded.checkpoints['600']!, slower.checkpoints['600']!), ['discrete.step 0 -> 20,000']);
const failure = workFailure('dkong', recorded, slower)!;
assert.match(failure, /interpreted at frame 600: 10,000 -> 30,000 \(\+200\.0%\)/);
assert.match(failure, /discrete\.step 0 -> 20,000/);
assert.match(failure, /record-goldens\.ts dkong/);

// A checkpoint on one side only fails: the recorded counts are for another contract.
assert.deepEqual(compareWork(recorded, contract({ 600: counts() })).unmatched, ['1200']);
assert.match(workFailure('dkong', recorded, contract({ 600: counts() }))!, /one side only: 1200/);

// Files: one per contract, its key made a file name.
const root = mkdtempSync(join(tmpdir(), 'work-counts-'));
try {
  assert.equal(workPath(root, 'c64:disk'), join(root, 'src/games/work/c64_disk.json'));
  assert.equal(readContractWork(root, 'dkong'), undefined);
  writeContractWork(root, recorded);
  assert.deepEqual(readContractWork(root, 'dkong'), recorded);
  assert.ok(readFileSync(workPath(root, 'dkong'), 'utf8').endsWith('}\n'));
} finally {
  rmSync(root, { recursive: true, force: true });
}

console.log('work-counts.spec: tolerance, rises fail, falls report, names that grew, files');
