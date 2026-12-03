import assert from 'node:assert/strict';
import { countInterpreted, countStreamUpdate, resetWork, work, workSnapshot } from './work-count.ts';

resetWork();
assert.deepEqual(workSnapshot(), {
  cycles: {}, rounds: 0, timers: 0, handlerCalls: 0, interpreted: 0, streams: {}, interpretedByName: {},
});

work.rounds += 3;
work.timers++;
work.handlerCalls += 2;
const update = {};
const reset = {};
countInterpreted(update, 'ym2151', 'update');
countInterpreted(update, 'ym2151', 'update');
countInterpreted(reset, 'ay8910', 'reset');
countStreamUpdate('ym', 100);
countStreamUpdate('ym', 50);
countStreamUpdate('dac', 7);

// Names come out sorted, so the same run always serializes to the same text.
const snapshot = workSnapshot({ sub: 20, main: 10 });
assert.deepEqual(snapshot, {
  cycles: { main: 10, sub: 20 },
  rounds: 3,
  timers: 1,
  handlerCalls: 2,
  interpreted: 3,
  streams: { dac: { updates: 1, samples: 7 }, ym: { updates: 2, samples: 150 } },
  interpretedByName: { 'ay8910.reset': 1, 'ym2151.update': 2 },
});
assert.deepEqual(Object.keys(snapshot.cycles), ['main', 'sub']);
assert.deepEqual(Object.keys(snapshot.streams), ['dac', 'ym']);

// Two IR objects with one name (overloads) are one entry.
countInterpreted({}, 'ym2151', 'update');
assert.equal(workSnapshot().interpretedByName['ym2151.update'], 3);

// A snapshot is a copy: counting on doesn't change it.
countStreamUpdate('dac', 1);
assert.equal(snapshot.streams.dac!.samples, 7);

resetWork();
assert.deepEqual(workSnapshot().interpretedByName, {});
assert.equal(work.rounds, 0);

console.log('work-count.spec: counters, snapshot, reset');
