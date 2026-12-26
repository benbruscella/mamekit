// The touch panel's own state, without a page: what a thumb holds down, where
// a lean puts an analogue axis, and when the controls are offered. Real touches
// on the drawn panel are e2e/specs/touch.spec.ts.

import assert from 'node:assert/strict';
import type { FieldBinding } from './input.ts';
import { heldPresses, keepTouchChoice, leanValue, touchWanted } from './touch-controls.ts';

const bind = (mask: number, activeValue?: number): FieldBinding =>
  ({ port: 'IN0', mask, keys: [], label: '', ...(activeValue === undefined ? {} : { activeValue }) });

// --- held presses ------------------------------------------------------------------
{
  const log: string[] = [];
  let releaseAll = (): void => {};
  const hold = heldPresses({
    press: (binding, down, source) => { log.push(`${source} ${binding.mask} ${down ? 'down' : 'up'}`); },
    onReleaseAll: listener => { releaseAll = listener; },
  }, 'touch:left');
  const taken = (): string[] => log.splice(0);
  const left = bind(1), up = bind(2);

  hold.want([left]);
  assert.deepEqual(taken(), ['touch:left 1 down']);
  hold.sync();
  hold.want([left]);
  assert.deepEqual(taken(), [], 'a thumb held still presses once');
  hold.want([up]);
  assert.deepEqual(taken(), ['touch:left 2 down', 'touch:left 1 up'], 'a slide changes over');
  releaseAll();
  hold.sync();
  assert.deepEqual(taken(), ['touch:left 2 down'], 'a thumb still down presses again after a reset let everything go');
  hold.want([]);
  assert.deepEqual(taken(), ['touch:left 2 up']);
  hold.want([]);
  assert.deepEqual(taken(), [], 'and lets go once');
}

// --- an analogue axis ----------------------------------------------------------------
{
  const low = bind(0xff, 0x10), high = bind(0xff, 0xf0);
  assert.equal(leanValue(low, high, 0), 0x80);
  assert.equal(leanValue(low, high, 0.05), 0x80, 'a resting thumb is the middle');
  assert.equal(leanValue(low, high, -1), 0x10);
  assert.equal(leanValue(low, high, 1), 0xf0);
  assert.equal(leanValue(low, high, 0.5), 0xb8);
  assert.equal(leanValue(high, low, 1), 0x10, 'an axis that counts the other way');
  assert.equal(leanValue(bind(0xf0, 0x20), bind(0xf0, 0xe0), 1), 0xe, 'in the field\'s own units');
}

// --- when they are offered -------------------------------------------------------------
{
  const kept = new Map<string, string>();
  const put = (name: string, value: unknown): void => { Object.defineProperty(globalThis, name, { value, configurable: true }); };
  const device = (touchPoints: number, handheld: boolean): void => {
    put('navigator', { maxTouchPoints: touchPoints });
    put('matchMedia', () => ({ matches: handheld }));
  };
  put('localStorage', { getItem: (key: string) => kept.get(key) ?? null, setItem: (key: string, value: string) => { kept.set(key, value); } });
  device(5, true);
  assert.equal(touchWanted(), true, 'a phone');
  device(10, false);
  assert.equal(touchWanted(), false, 'a laptop with a touch screen has a keyboard');
  keepTouchChoice(true);
  assert.equal(touchWanted(), true, 'unless its owner asks');
  device(5, true);
  keepTouchChoice(false);
  assert.equal(touchWanted(), false, 'and a phone\'s can be put away');
  keepTouchChoice(true);
  device(0, false);
  assert.equal(touchWanted(), false, 'nothing to touch');
}

console.log('touch-controls.spec: held presses, analogue lean and the device\'s choice passed');
