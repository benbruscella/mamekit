import assert from 'node:assert/strict';
import { firstSolveDifference, matchGroups, parseSolveLog, solveReport } from './solve-diff.ts';

// MAME names a net and lists its terminals, under the netlist's own prefixes;
// ours names a group g<n> and a net after one terminal, in its own order.
const mame = parseSolveLog([
  'N solver_A 0 net.R1.1 snd.R1.1 snd.C1.2',
  'N solver_A 1 net.Q1.B snd.Q1.B',
  'N solver_B 0 net.R9.2 snd.R9.2',
  'B 100 0 0 1',
  'S 1000 solver_A solve_now:Q1 1200 1.5 0.25',
  'S - solver_A solve_now 1200 1.5 0.25',
  'S 2200 solver_A timestep 2400 1.75 0.5',
].join('\n'));
const ours = parseSolveLog([
  'N g0 0 Q1.B',
  'N g0 1 C1.2',
  'N g3 0 U7.4',
  'S 1000 g0 - 1200 0.25 1.5',
  'S - g0 - 1200 0.25 1.5',
  'S 2200 g0 - 2400 0.5 1.875',
].join('\n'));
assert.deepEqual(mame.solves.get('solver_A')![1], { next: 1200, v: [1.5, 0.25] }, 'a skipped solve has no time');
const matches = matchGroups(ours, mame);
assert.deepEqual(matches[0], { ours: 'g0', mame: 'solver_A', netMap: [1, 0] }, 'nets match through terminal names, in either order');
assert.deepEqual(matches[1], { ours: 'g3', netMap: [undefined] });
const found = firstSolveDifference(matches[0]!, ours, mame);
assert.equal(found.compared, 2, 'skipped solves are left out');
assert.deepEqual([found.difference?.index, found.difference?.what, found.difference?.net, found.difference?.values], [1, 'voltage', 'C1.2', [1.75, 1.875]]);
const report = solveReport(
  ['N g0 0 Q1.B', 'S 10 g0 - 20 1', 'S 30 g0 - 40 2'].join('\n'),
  ['N s 0 n x.Q1.B', 'S 10 s why 20 1', 'S 30 s why 41 2', 'N t 0 m y.Z'].join('\n'));
assert.match(report[0]!, /g0 +s +1\/1 nets +2 solves; first differs at solve 1 .*next step MAME 41, ours 40 ticks/);
assert.match(report[1]!, /MAME solvers with no group of ours: t/);
console.log('solve-diff.spec: log parsing, net and solver matching, first difference passed');
