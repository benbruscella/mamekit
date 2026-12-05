import assert from 'node:assert/strict';
import { failOnUnaccountedCalls } from './acceptance-harness.ts';

// One process can run several contracts (record:semantics does). Each run
// judges an unresolved call by its own machine's known gaps: digdug, run after
// asteroid, used to fail on a gap unresolved-calls.ts lists for digdug.
const hooks = globalThis as { mamekitMissingCall?: (name: string) => undefined };
delete hooks.mamekitMissingCall;
failOnUnaccountedCalls('asteroid');
assert.throws(() => hooks.mamekitMissingCall!('m_cpu3_interrupt_timer.adjust'), /asteroid: the call/);
failOnUnaccountedCalls('digdug');
assert.equal(hooks.mamekitMissingCall!('m_cpu3_interrupt_timer.adjust'), undefined);

// A census tool's own listener is kept.
const census = (): undefined => undefined;
hooks.mamekitMissingCall = census;
failOnUnaccountedCalls('asteroid');
assert.equal(hooks.mamekitMissingCall, census);
delete hooks.mamekitMissingCall;
console.log('acceptance-harness.spec: unaccounted-call listener follows each run');
