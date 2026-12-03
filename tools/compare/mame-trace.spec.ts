import assert from 'node:assert/strict';
import { describeTraceEvent, parseTrace, traceAround, traceSubtarget } from './mame-trace.ts';

// The make SUBTARGET is the driver file's name, so two drivers never share a binary.
assert.equal(traceSubtarget('src/mame/commodore/c64.cpp'), 'mkc64');
assert.equal(traceSubtarget('src/mame/namco/polepos.cpp'), 'mkpolepos');
assert.equal(traceSubtarget('src/mame/sinclair/spec128.cpp'), 'mkspec128');

// A trace as mktrace.h writes it: a round cut short by a timer, the timer,
// and the round after it. Times carry all eighteen attosecond digits.
const text = [
  'R 4.457566711000000000 4.457567688778038518 quantum',
  'X :u7 1 4.457567855330000000 4559000',
  'X :iec8:c1541:ucd5 1 4.457567000000000000 4457567',
  'R 4.457567688778038518 4.457568000000000000 timer',
  'M 4.457567855330000000',
  'T 4.457568000000000000 c2n_device::read_tick 0',
  'A 4.457568000000000000 4.457590675736961451 0.000022675736961451 c2n_device::read_tick',
  'Y 4.457568100000000000 4.457568100000000000 device_execute_interface::device_input::empty_event_queue',
  'L 4.457568100000000000 :u7 0 1 0',
  'K 4.457570000000000000 :u7 0 0 f8be',
  'R 4.457568000000000000 4.457568977778038518 quantum',
  'V 4.460000000000000000 :screen begin 266',
  'not a trace line',
  '',
].join('\n');
const events = parseTrace(text);
assert.equal(events.length, 12, 'every line of a known kind is an event; anything else is skipped');
assert.deepEqual(events.map(event => event.kind).join(''), 'RXXRMTAYLKRV');
assert.equal(events[1]!.exact, '4.457567855330000000', 'a device\'s event is timed by where it stands');
assert.equal(events[1]!.time, 4.45756785533);

// Read as a person reads it: microseconds, every digit kept.
assert.equal(describeTraceEvent(events[0]!),
  'round      base 4457566.711000000000 us  target 4457567.688778038518 us  (a quantum)');
assert.equal(describeTraceEvent(events[3]!),
  'round      base 4457567.688778038518 us  target 4457568.000000000000 us  (ends at a timer)');
assert.match(describeTraceEvent(events[1]!), /ran {6}:u7 1 cycles, now at 4457567\.855330000000 us/);
assert.match(describeTraceEvent(events[5]!), /timer {6}c2n_device::read_tick fires, due 4457568\.000000000000 us/);
assert.match(describeTraceEvent(events[6]!), /every 22\.675736961451 us/);
assert.match(describeTraceEvent(events[7]!), /posted .*empty_event_queue at .* \(synchronize\)/);
assert.match(describeTraceEvent(events[9]!), /irq ack {2}:u7 line 0 .* pc f8be/);
assert.match(describeTraceEvent(events[11]!), /VBLANK begins at 4460000\.000000000000 us {2}frame_number 266/);

// Around a time: whole rounds, from the one in progress before it to the end of the one after.
const around = traceAround(events, 4.457567855, 0.5e-6, 0.2e-6);
assert.equal(around[0]!.kind, 'R');
assert.equal(around[0]!.index, 0, 'back to the start of the round in progress');
assert.equal(around.at(-1)!.kind, 'K', 'and on to the end of the round the time falls in');
assert.deepEqual(traceAround(events, 9, 1e-6, 1e-6), [], 'nothing past the trace\'s end');

console.log('mame-trace.spec: subtarget names, trace parsing, descriptions and windows passed');
