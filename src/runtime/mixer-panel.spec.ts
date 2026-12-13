import assert from 'node:assert/strict';
import { formatEngineering, scaleToSlider, sliderToScale } from './mixer-panel.ts';
import { GeneratedNetlistSolver } from '../hardware/speaker/netlist-solver.ts';
import type { GeneratedNetlistPlanData } from '../ir/netlist-plan.ts';

// 1. Engineering unit formatting for resistors and capacitors.
assert.equal(formatEngineering(47000, 'Ω'), '47.0 kΩ');
assert.equal(formatEngineering(1_200_000, 'Ω'), '1.20 MΩ');
assert.equal(formatEngineering(220, 'Ω'), '220 Ω');
assert.equal(formatEngineering(1e-7, 'F'), '100 nF');
assert.equal(formatEngineering(4.7e-6, 'F'), '4.70 µF');
assert.equal(formatEngineering(22e-12, 'F'), '22.0 pF');

// 2. Log-scale slider roundtrip stays accurate and bounded to 0.1x..10x.
assert.ok(Math.abs(sliderToScale(0) - 1) < 1e-12);
assert.ok(Math.abs(sliderToScale(1) - 10) < 1e-12);
assert.ok(Math.abs(sliderToScale(-1) - 0.1) < 1e-12);
assert.ok(Math.abs(scaleToSlider(sliderToScale(0.35)) - 0.35) < 1e-12);

// 3. Live Netlist circuit-bending: tuning a voltage-divider resistor shifts node voltage,
//    and resetComponents() restores the exact MAME schematic voltage.
const dividerPlan: GeneratedNetlistPlanData = {
  nodes: 3,
  nodeNames: ['GND', 'VCC', 'OUT'],
  rails: [{ node: 0, volts: 0 }, { node: 1, volts: 5 }],
  groups: [[2]],
  elements: [
    { kind: 'r', a: 1, b: 2, g: 1 / 1000 }, // R1 = 1 kOhm from 5V to OUT
    { kind: 'r', a: 2, b: 0, g: 1 / 1000 }, // R2 = 1 kOhm from OUT to GND
  ],
  frontiers: [],
  gmin: 1e-9,
  reltol: 1e-3,
  vntol: 1e-7,
  nrLoops: 25,
  inputs: [],
  logicInputs: [],
  output: { node: 2, mult: 1, offset: 0 },
};

const solver = new GeneratedNetlistSolver(dividerPlan, 48000);
const initialV = solver.read(1 / 48000);
assert.ok(Math.abs(initialV - 2.5) < 1e-6, `50/50 divider should sit at 2.5V, got ${initialV}`);

const before = solver.inspect();
assert.equal(before.components.length, 2, 'both resistors appear in workbench');
assert.equal(before.components[0]!.nodeA, 'VCC');
assert.equal(before.components[0]!.nodeB, 'OUT');

// Triple R1 (3 kOhm vs 1 kOhm) -> OUT drops to 5 * (1 / 4) = 1.25 V!
solver.setComponentScale(before.components[0]!.id, 3);
const bentV = solver.read(2 / 48000);
assert.ok(Math.abs(bentV - 1.25) < 1e-6, `bent divider should sit at 1.25V, got ${bentV}`);

// Resetting restores exact 2.5 V!
solver.resetComponents();
const restoredV = solver.read(3 / 48000);
assert.ok(Math.abs(restoredV - 2.5) < 1e-6, `restored divider should return to 2.5V, got ${restoredV}`);

console.log('mixer-panel.spec: engineering units, log sliders, and live netlist circuit-bending passed');
