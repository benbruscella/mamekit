import assert from 'node:assert/strict';
import { changedMachines } from './record-semantics.ts';

const fingerprint = (sha256: string) => ({ sha256, callbacks: 0, frameEvents: 0, devices: 0, handlers: 0, maps: 0, palette: '' });
const recorded = { schemaVersion: 1 as const, targets: { pengo: fingerprint('a'), crush: fingerprint('b') } };
// A changed machine and a new one are run against their MAME gates; an unchanged one is not.
assert.deepEqual(changedMachines(recorded, { schemaVersion: 1, targets: { pengo: fingerprint('c'), crush: fingerprint('b'), qbert: fingerprint('d') } }),
  ['pengo', 'qbert']);
// With no baseline yet, every machine is new.
assert.deepEqual(changedMachines(undefined, recorded), ['crush', 'pengo']);

console.log('record-semantics spec passed');
