import assert from 'node:assert/strict';
import { configurationFailures, droppedConfiguration, type ConfiguredDevice } from './configuration-calls.ts';

const methods = new Map([
  ['Z80', new Set(['set_daisy_config'])],
  ['TMS34010', new Set<string>()],
  ['SPEAKER', new Set<string>()],
]);
const call = (method: string, ...args: unknown[]) => ({ method, args });

// Carried: the generated device has the method.
assert.deepEqual(droppedConfiguration('a', [{ tag: 'maincpu', type: 'Z80', configuration: [call('set_daisy_config')] }], methods), []);

// Dropped: nothing takes it, and the board is named.
const pengo: ConfiguredDevice[] = [{ tag: 'maincpu', type: 'Z80', configuration: [call('set_unknown_thing')] }];
assert.deepEqual(droppedConfiguration('pengo', pengo, methods), [{ game: 'pengo', tag: 'maincpu', type: 'Z80', method: 'set_unknown_thing' }]);

// A device without a generated definition is configured by its own compiler: not sorted.
assert.deepEqual(droppedConfiguration('a', [{ tag: 'screen', type: 'SCREEN', configuration: [call('set_raw')] }], methods), []);
// `_5A22` and `5A22` are one type.
assert.equal(droppedConfiguration('snes', [{ tag: 'maincpu', type: '_Z80', configuration: [call('nope')] }], methods).length, 1);

// Consumed, and checked against the board where it can be.
const clocked: ConfiguredDevice = { tag: 'maincpu', type: 'Z80', clock: 4_000_000, configuration: [call('set_clock', 4_000_000)] };
assert.deepEqual(droppedConfiguration('a', [clocked], methods), []);
const drifted = droppedConfiguration('a', [{ ...clocked, clock: 3_000_000 }], methods);
assert.equal(drifted.length, 1);
assert.match(drifted[0]!.consumerFailed ?? '', /device clock/);
// reset_routes holds only ahead of the routes that follow it.
assert.deepEqual(droppedConfiguration('a', [{ tag: 'maincpu', type: 'Z80', configuration: [call('reset_routes'), call('add_route', 0)] }], methods), []);
assert.equal(droppedConfiguration('a', [{ tag: 'maincpu', type: 'Z80', configuration: [call('add_route', 0), call('reset_routes')] }], methods).length, 1);
// set_screen names the board's first screen (mk and nbajam have two), or the only one.
const screens = (named?: string): ConfiguredDevice[] => [
  { tag: 'maincpu', type: 'TMS34010', configuration: [named === undefined ? call('set_screen') : call('set_screen', named)] },
  { tag: 'screen', type: 'SCREEN' },
  { tag: 'screen2', type: 'SCREEN' },
];
assert.deepEqual(droppedConfiguration('mk', screens('screen'), methods), []);
assert.equal(droppedConfiguration('mk', screens('screen2'), methods).length, 1, 'not the first screen');
assert.equal(droppedConfiguration('mk', screens(), methods).length, 1, 'no name and two screens');

// The gate: a drop not listed for its machine fails, and an entry for another machine does not cover it.
const known = new Map([['Z80.set_unknown_thing', 'pacman']]);
const failures = configurationFailures(droppedConfiguration('pengo', pengo, methods), ['pengo'], known);
assert.equal(failures.length, 1);
assert.match(failures[0]!, /pengo: the configuration call maincpu->set_unknown_thing\(\) on Z80 reaches nothing/);
assert.deepEqual(configurationFailures(droppedConfiguration('pengo', pengo, methods), ['pengo'], new Map([['Z80.set_unknown_thing', 'pacman pengo']])), []);
// The list only shrinks: a listed machine, generated, that no longer drops it fails too.
assert.deepEqual(configurationFailures([], ['pacman'], known), [
  'pacman: Z80.set_unknown_thing is listed as dropped in src/gen/configuration-calls.ts but no longer is: delete it there',
]);
// A listed machine not generated this time says nothing.
assert.deepEqual(configurationFailures([], ['dkong'], known), []);

console.log('configuration-calls spec passed');
