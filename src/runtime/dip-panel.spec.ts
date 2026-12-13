import assert from 'node:assert/strict';
import { DipBankModel, maskOptions } from './dip-panel.ts';
import type { DipDefault, PortSpec } from './input.ts';

const dips: DipDefault[] = [
  {
    port: 'DSW1',
    mask: 0x03,
    value: 0x01,
    name: 'Coinage',
    settings: [
      { value: 0x00, name: 'Free Play' },
      { value: 0x01, name: '1 Coin/1 Credit' },
      { value: 0x02, name: '1 Coin/2 Credits' },
      { value: 0x03, name: '2 Coins/1 Credit' },
    ],
  },
  {
    port: 'DSW1',
    mask: 0x0c,
    value: 0x08,
    name: 'Lives',
    settings: [
      { value: 0x00, name: '1' },
      { value: 0x04, name: '2' },
      { value: 0x08, name: '3' },
      { value: 0x0c, name: '5' },
    ],
  },
  {
    port: 'IN1',
    mask: 0x10,
    value: 0x10,
    name: 'Service Mode',
  },
];

const ports: PortSpec[] = [
  { tag: 'DSW1', init: 0xc9 },
  { tag: 'IN1', init: 0xff },
];

const model = new DipBankModel(dips, ports);
assert.deepEqual(model.ports, ['DSW1', 'IN1']);
assert.equal(model.portByte('DSW1'), 0xc9);
assert.equal(model.fieldValue(dips[0]!), 0x01);
assert.equal(model.fieldValue(dips[1]!), 0x08);
assert.equal(model.modifiedCount(), 0);
assert.deepEqual(model.overrides(), []);

// Setting Free Play (0x00) updates only bits 0..1 without disturbing Lives (bits 2..3).
model.setField('DSW1', 0x03, 0x00);
assert.equal(model.portByte('DSW1'), 0xc8);
assert.equal(model.fieldValue(dips[0]!), 0x00);
assert.equal(model.fieldValue(dips[1]!), 0x08);
assert.equal(model.modifiedCount(), 1);
assert.deepEqual(model.overrides(), [{ port: 'DSW1', mask: 0x03, value: 0x00 }]);

// Flipping physical rocker bit 4 of IN1 toggles Service Mode ON (bit cleared) and OFF.
const toggled = model.toggleBit('IN1', 4);
assert.equal(toggled, 0x00);
assert.equal(model.isModified(dips[2]!), true);
assert.equal(model.modifiedCount(), 2);

// Saving and re-applying overrides reproduces the exact byte state.
const saved = model.overrides();
model.resetAll();
assert.equal(model.modifiedCount(), 0);
assert.equal(model.portByte('DSW1'), 0xc9);
assert.equal(model.portByte('IN1'), 0xff);

model.applyOverrides(saved);
assert.equal(model.portByte('DSW1'), 0xc8);
assert.equal(model.portByte('IN1'), 0xef);
assert.equal(model.modifiedCount(), 2);

// Fallback maskOptions produces clean options for 1-bit and 2-bit masks.
assert.equal(maskOptions(0x10).length, 2);
assert.equal(maskOptions(0x0c).length, 4);
assert.deepEqual(maskOptions(0x0c).map(o => o.value), [0x00, 0x04, 0x08, 0x0c]);

console.log('dip-panel.spec: DIP bank bitfields, physical rockers, and overrides passed');
