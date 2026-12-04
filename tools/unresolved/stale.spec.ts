import assert from 'node:assert/strict';
import { staleEntries, unlistedCalls, type CensusRun } from './stale.ts';

const known = new Map([['live.call', 'a'], ['rtype.timer', 'rtype'], ['gone.call', 'a rtype']]);
const clean: CensusRun[] = [
  { contract: 'a', calls: { 'live.call': 3 } },
  { contract: 'rtype', calls: { 'rtype.timer': 9 } },
];

// A complete, clean census lists exactly the unreached entries.
assert.deepEqual(staleEntries(clean, known, true), { kind: 'complete', stale: [{ call: 'gone.call', machines: ['a', 'rtype'], whole: true }] });

// Per machine (#311): a call one listed machine still reaches and another no
// longer does loses the second machine only. A scenario counts for its machine.
const shared = new Map([['shared.call', 'a rtype']]);
assert.deepEqual(staleEntries([{ contract: 'a:play', calls: { 'shared.call': 1 } }, { contract: 'rtype', calls: {} }], shared, true),
  { kind: 'complete', stale: [{ call: 'shared.call', machines: ['rtype'], whole: false }] });

// A call reached by a machine it is not listed for is unlisted, whatever another machine's entry says.
assert.deepEqual(unlistedCalls([{ contract: 'b:one', calls: { 'live.call': 1, 'new.call': 2 } }, clean[0]!], known), [
  { call: 'live.call', machines: ['b'] },
  { call: 'new.call', machines: ['b'] },
]);

// A filtered or shortened census never lists any.
assert.deepEqual(staleEntries(clean, known, false), { kind: 'partial', reason: 'filtered' });

// A run with no result at all: nothing is stale, and the run is named.
const noResult: CensusRun[] = [clean[0]!, { contract: 'rtype', calls: {}, error: 'no result (exit SIGSEGV)' }];
assert.deepEqual(staleEntries(noResult, known, true), {
  kind: 'partial', reason: 'ended-early', ended: [{ contract: 'rtype', error: 'no result (exit SIGSEGV)' }],
});

// A run that threw part way reported some calls but not its later ones
// (#237: rtype's scanline timer was listed for deletion). Still nothing stale.
const threw: CensusRun[] = [
  clean[0]!,
  { contract: 'rtype', calls: { 'other.call': 1 }, error: 'AssertionError: fps 8.1 below floor 10' },
];
const verdict = staleEntries(threw, known, true);
assert.equal(verdict.kind, 'partial');
assert.deepEqual(verdict.kind === 'partial' && verdict.reason === 'ended-early' && verdict.ended.map(run => run.contract), ['rtype']);

console.log('unresolved stale-entry spec passed');
