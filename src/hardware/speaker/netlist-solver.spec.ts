import assert from 'node:assert/strict';
import { fromMachineTime, GeneratedNetlistSolver } from './netlist-solver.ts';

// A stream input's tick is whole netlist ticks (100 ps), handed over as
// seconds: it must come back as the same tick, however late in the run.
// Altered Beast's YM2151 ticks every 160000 from 5.1782608334 s.
for (let k = 0; k < 20000; k++) {
  const tick = 51782608334 + k * 160000;
  assert.equal(Math.round(fromMachineTime(tick / 1e10) * 1e10), tick, `tick ${tick} stays on its tick`);
}
// An hour in, too.
assert.equal(Math.round(fromMachineTime(36000000000017 / 1e10) * 1e10), 36000000000017);
// A time between ticks is still cut down to the one before (nltime_from_attotime).
assert.equal(Math.round(fromMachineTime(51782608334.6 / 1e10) * 1e10), 51782608334);
assert.equal(Math.round(fromMachineTime(0.99e-10) * 1e10), 0);

// A 2-node group follows MAME's fill_matrix_and_rhs terminal order (non-rail
// first, rail second in element order), generic_capacitor_const's C*(1/h)+gmin,
// and matrix_solver_direct2_t's Cramer's rule (#348).
{
  const g1 = 1 / 20000;
  const g2 = 1 / 90000;
  const cap = 3.3 * 1e-6;
  const gmin = 1e-9;
  const solver = new GeneratedNetlistSolver({
    nodes: 4,
    rails: [{ node: 0, volts: 5 }, { node: 1, volts: 0 }],
    pushedRails: [0],
    groups: [[2, 3]],
    elements: [
      { kind: 'logic', output: 2, vcc: 0, gnd: 1, net: 0, state: 1, rLow: 1, rHigh: 130, vLow: 0.1, vHigh: 1 },
      { kind: 'r', a: 2, b: 3, g: g1 },
      { kind: 'c', a: 3, b: 1, c: cap },
      { kind: 'r', a: 3, b: 1, g: g2 },
    ],
    frontiers: [],
    gmin,
    reltol: 1e-3,
    vntol: 1e-7,
    nrLoops: 250,
    frequency: 48000,
    inputs: [],
    logicInputs: [],
    logicNets: 1,
    logic: [],
    output: { node: 3, mult: 1, offset: 0 },
  }, 48000);
  // First solve at t = 1 tick (pushed rail), then 10 steps of 208333 ticks.
  const gp = 1 / 130;
  const a = g1 + gmin + gp;
  const b = -g1;
  const c = -g1;
  const rhs0 = -gp * 1 + gp * 5;
  let expected = 0;
  for (const hTicks of [1, 208333, 208333, 208333, 208333, 208333]) {
    const h = hTicks * 1e-10;
    const gC = cap * (1 / h) + gmin;
    const d = g1 + gC + g2;
    expected = (a * (gC * expected) - c * rhs0) / (a * d - b * c);
  }
  const actual = solver.read((1 + 5 * 208333) / 1e10);
  assert.equal(actual, expected, 'direct2 + fill_matrix_and_rhs terminal order matches bit-for-bit');
}

// A frontier pushed by group 0 at tick t lands at t + 1, after m_Q_step for
// t + 1 (LIFO queue in nld_solver.cpp), so group 1 solving at t + 1 still sees
// the prior voltage and sees the new voltage from t + 2 onward (#348).
{
  const traces: string[] = [];
  const solver = new GeneratedNetlistSolver({
    nodes: 5,
    rails: [{ node: 0, volts: 0 }, { node: 1, volts: 5 }, { node: 3, volts: 0 }],
    pushedRails: [1],
    groups: [[2], [4]],
    elements: [
      { kind: 'r', a: 2, b: 1, g: 1e-3 },
      { kind: 'r', a: 2, b: 0, g: 1e-3 },
      { kind: 'r', a: 4, b: 3, g: 1e-3 },
      { kind: 'r', a: 4, b: 0, g: 1e-3 },
    ],
    frontiers: [{ from: 2, to: 3 }],
    gmin: 1e-9,
    reltol: 1e-3,
    vntol: 1e-7,
    nrLoops: 250,
    frequency: 48000,
    inputs: [],
    logicInputs: [],
    output: { node: 4, mult: 1, offset: 0 },
  }, 48000, { until: 1e-4, write: line => traces.push(line) });
  // At t = 1 tick: group 0 solves node 2 = 2.5 V and queues frontier for t = 2.
  // Group 1 has no pushed rail, so its first scheduled solve is at maxStepTicks.
  // Verify node 4 reads 1.25 V once past t = 2, and was 0 V at t = 1..2.
  assert.equal(solver.read(2 / 1e10), 0, 'before group 1 solves, output stays at 0');
  assert.equal(solver.read(300000 / 1e10), 1.25, 'after frontier settles, group 1 sees 2.5 V / 2');
  assert.ok(traces.some(line => line.startsWith('S 1 g0 ')), 'solve trace records integer ticks');
}

console.log('netlist-solver.spec: machine time, direct2/fill order, and frontier visibility passed');
