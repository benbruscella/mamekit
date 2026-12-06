import assert from 'node:assert/strict';
import { fromMachineTime } from './netlist-solver.ts';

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
console.log('netlist-solver.spec: machine time to netlist ticks passed');
