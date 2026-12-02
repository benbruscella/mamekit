import assert from 'node:assert/strict';
import { parseTrace } from './mame-trace.ts';
import { compareEvents, coreEvents } from './event-diff.ts';

// MAME's trace and ours name the same things differently: a device's tag has
// a leading colon there, a timer's callback its class there and its device here.
const mame = coreEvents(parseTrace([
  'R 1.000000000000000000 1.000001000000000000 quantum',
  'T 1.000010000000000000 c2n_device::read_tick 0',
  'T 1.000032675736961451 c2n_device::read_tick 0',
  'T 1.000055351473922902 c2n_device::read_tick 0',
  'L 1.000033000000000000 :u7 0 1 0',
  'K 1.000040000000000000 :u7 0 0 f8be',
  'T 1.020000000000000000 sound_manager::update 0',
  'V 1.016000000000000000 :screen begin 59',
  'V 1.018000000000000000 :screen end 60',
].join('\n')));
const ours = coreEvents(parseTrace([
  'T 1.000010000000000 tape:c1530/read_tick 0',
  'T 1.000032675736961 tape:c1530/read_tick 0',
  'T 1.000055351473923 tape:c1530/read_tick 0',
  'L 1.000033000000000 u7 0 1 0',
  'K 1.000046000000000 u7 0 0 f8c1',
  'V 1.016000000000000 screen begin 59',
  'V 1.018000000000000 screen end 61',
].join('\n')));
assert.equal(mame.length, 8, 'a round is no event of the machine');
assert.equal(mame[0]!.stream, 'timer read_tick');
assert.equal(ours[0]!.stream, 'timer read_tick');

const comparison = compareEvents(mame, ours);
assert.equal(comparison.streams, 5);
assert.deepEqual(comparison.onlyMame, ['timer update'], 'a timer of MAME\'s we do not run as one is listed, not compared');
assert.deepEqual(comparison.onlyOurs, []);
assert.deepEqual(comparison.differences.map(d => `${d.stream} #${d.index} ${d.reason}`),
  ['irq ack u7 0 #0 time', 'vblank end #0 detail'], 'earliest first');
const first = comparison.differences[0]!;
assert.equal(Math.round((first.ours!.time - first.mame!.time) * 1e6), 6, 'the interrupt was taken six microseconds late');

// A stream one side stops: reported, except a single event cut off by the window's edge.
const cut = compareEvents(mame, ours.filter((event, index) => !(event.stream === 'timer read_tick' && index === 2)));
assert.equal(cut.differences.some(d => d.stream === 'timer read_tick'), false);
const short = compareEvents(mame, ours.filter(event => event.stream !== 'timer read_tick' || event.time < 1.00002));
assert.equal(short.differences[0]!.stream, 'timer read_tick');
assert.equal(short.differences[0]!.reason, 'missing');
assert.equal(short.differences[0]!.before.length, 1, 'with the occurrences that agreed before it');

// MAME's NMI is line 64; ours is carried as -1. The same line.
assert.equal(coreEvents(parseTrace('L 1.0 :maincpu 64 1 0'))[0]!.stream, coreEvents(parseTrace('L 1.0 maincpu -1 1 0'))[0]!.stream);

console.log('event-diff.spec: streams, naming, first difference and window edges passed');
