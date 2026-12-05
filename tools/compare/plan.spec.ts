import assert from 'node:assert/strict';
import type { FieldBinding } from '../../src/runtime/input.ts';
import type { ShellConfig } from '../../src/runtime/shell.ts';
import { boardRam, boardRamByName, inputTimeline, MEDIA_SWITCH, moveBootEvent, parseIoTap, parseRanges, ramBytesPerFrame, ramFrames, ramItemLabel, startSchedule } from './plan.ts';
import { itemsScriptPath, luaScriptPath, mameFrames, oracleScriptPath, watchScriptPath } from './mame-side.ts';

const bindings: FieldBinding[] = [
  { port: 'ctrl1:JOYPAD', mask: 0x08, keys: ['Enter'], label: 'Start', type: 'IPT_START' },
  { port: 'ctrl1:JOYPAD', mask: 0x01, keys: ['KeyX'], label: 'A', type: 'IPT_BUTTON1' },
  { port: 'ctrl2:GUN_X', mask: 0xff, keys: [], label: 'Aim X', type: 'IPT_LIGHTGUN_X', lightgun: { axis: 'x', min: 0, max: 255 } },
  { port: 'ctrl2:GUN_Y', mask: 0xff, keys: [], label: 'Aim Y', type: 'IPT_LIGHTGUN_Y', lightgun: { axis: 'y', min: 0, max: 239 } },
  { port: 'IN0', mask: 0x10, keys: ['KeyP'], label: 'Paddle', type: 'IPT_PADDLE', activeValue: 200 },
];

// The #167 survey's schedule: Start held six frames every 300, from 300.
assert.deepEqual(startSchedule(bindings, 1000).map(action => action.atFrame), [299, 599, 899]);
// A pad with no Start (the Master System's) starts on player one's button 1.
assert.deepEqual(startSchedule(bindings.slice(1), 1000).map(action => 'code' in action ? action.code : undefined), ['KeyX', 'KeyX', 'KeyX']);
assert.throws(() => startSchedule(bindings.slice(2), 1000), /no Start key or first button/);

// Frames follow runGameAcceptance: a key is held, then released, before the
// next action is looked at, and an action whose frame has passed goes at once.
const timeline = inputTimeline([
  { atFrame: 10, code: 'Enter', heldFrames: 6, releasedFrames: 4 },
  { atFrame: 12, code: 'KeyX', heldFrames: 2, releasedFrames: 0 },
  { atFrame: 30, aim: [128, 100] },
  { atFrame: 30, text: 'RUN{ENTER}' },
  { atFrame: 40, reset: true },
], bindings, { frame: 181, text: 'LOAD{ENTER}', play: true });
// An aim moves a value, which the recorder gives MAME once ours has read it
// (input-mirror.spec.ts), so it adds nothing here.
assert.deepEqual(timeline.inputs, [
  { port: 'ctrl1:JOYPAD', mask: 0x08 },
  { port: 'ctrl1:JOYPAD', mask: 0x01 },
]);
assert.deepEqual(timeline.events, {
  10: [{ kind: 'press', input: 0 }],
  16: [{ kind: 'release', input: 0 }],
  20: [{ kind: 'press', input: 1 }],
  22: [{ kind: 'release', input: 1 }],
  30: [{ kind: 'text', text: 'RUN{ENTER}' }],
  40: [{ kind: 'reset' }],
  181: [{ kind: 'boot', text: 'LOAD{ENTER}', play: true }],
});
// A quickload holds the start until it has loaded: the command moves to the
// frame it was typed on, alone or beside other input, and nothing else moves.
const moved = inputTimeline([{ atFrame: 151, code: 'Enter', heldFrames: 1, releasedFrames: 0 }], bindings,
  { frame: 151, text: 'RUN{ENTER}', play: false });
moveBootEvent(moved, 160);
assert.deepEqual(moved.events, {
  151: [{ kind: 'press', input: 0 }],
  152: [{ kind: 'release', input: 0 }],
  160: [{ kind: 'boot', text: 'RUN{ENTER}', play: false }],
});
moveBootEvent(moved, 160);
assert.deepEqual(Object.keys(moved.events), ['151', '152', '160'], 'moving to where it already is changes nothing');

// A reset sets the board's frame counter back to zero, and the harness waits
// for an action's frame on that counter: Joust's Advance at "700", after its
// reset at 620, is pressed 700 frames after the reset. The timeline counts on.
const afterReset = inputTimeline([
  { atFrame: 620, reset: true },
  { atFrame: 80, code: 'Enter', heldFrames: 4, releasedFrames: 0 },
  { atFrame: 60, code: 'KeyX', heldFrames: 1, releasedFrames: 0 },
], bindings);
assert.deepEqual(afterReset.events, {
  620: [{ kind: 'reset' }],
  700: [{ kind: 'press', input: 0 }],
  704: [{ kind: 'release', input: 0 }, { kind: 'press', input: 1 }],
  705: [{ kind: 'release', input: 1 }],
});

// MAME is told the medium for every kind of shelf the software room mounts.
assert.deepEqual(MEDIA_SWITCH, { cartridge: 'cart', cassette: 'cass', floppy: 'flop', quickload: 'quik' });

assert.throws(() => inputTimeline([{ atFrame: 1, code: 'KeyQ', heldFrames: 1, releasedFrames: 0 }], bindings), /no control is bound to KeyQ/);
// A key on an analog control is no press: the value it moves is recorded.
const paddle = inputTimeline([{ atFrame: 1, code: 'KeyP', heldFrames: 1, releasedFrames: 0 }], bindings);
assert.deepEqual(paddle, { inputs: [], events: {} });
// An analog action holds the timeline as long as a key would; a machine signal
// has no port value to mirror.
const analog = inputTimeline([
  { atFrame: 1, analog: 'Paddle', value: 0.5, heldFrames: 4, releasedFrames: 2 },
  { atFrame: 2, code: 'Enter', heldFrames: 1, releasedFrames: 0 },
], bindings);
assert.deepEqual(analog.events, { 7: [{ kind: 'press', input: 0 }], 8: [{ kind: 'release', input: 0 }] });
assert.throws(() => inputTimeline([{ atFrame: 1, signal: 'nmi', assertedFrames: 1 }], bindings), /no port value/);

assert.deepEqual(parseRanges('maincpu:0-7ff,6000'), { tag: 'maincpu', ranges: [[0, 0x7ff], [0x6000, 0x6000]] });
assert.deepEqual(parseRanges('iec8:c1541:ucd5:0-7ff'), { tag: 'iec8:c1541:ucd5', ranges: [[0, 0x7ff]] });
assert.deepEqual(ramFrames({ cpus: [], from: 1, to: 10, every: 4 }), [1, 5, 9]);

// MAME captures every compared frame at every offset tried, never frame 0.
assert.deepEqual(mameFrames({ frames: [1, 600], offsets: [-1, 0, 1] } as never, [2]),
  { snapshots: [1, 2, 599, 600, 601], ram: [1, 2, 3] });

// RAM the board maps: each processor's ranges, and a bank device's own space (the
// Spectrum's RAM is mapped in `specmem`, behind the processor's one handler).
const board = (cpus: object[], bankDevices: object[] = []) => ({ board: { cpus, bankDevices } }) as unknown as ShellConfig;
const spectrum = board(
  [{ tag: 'maincpu', ranges: [{ start: 0, end: 0xffff, kind: 'handler' }] }],
  [{ tag: 'specmem', ranges: [{ start: 0x4000, end: 0x5aff, kind: 'ram', share: 'video_ram' }, { start: 0x5b00, end: 0xffff, kind: 'ram' }] }]);
assert.deepEqual(boardRam(spectrum), [{ tag: 'specmem', ranges: [[0x4000, 0x5aff], [0x5b00, 0xffff]] }]);
// Read by member name as well wherever the main processor maps no RAM range: a fact of the map.
assert.equal(boardRamByName(spectrum), true);
const c64 = board([
  { tag: 'u7', ranges: [{ start: 0, end: 0xffff, kind: 'handler' }] },
  { tag: 'iec8:c1541:ucd5', ranges: [{ start: 0, end: 0x7ff, kind: 'ram' }] },
]);
assert.equal(boardRamByName(c64), true, 'a drive\'s RAM is not the machine\'s');
assert.equal(boardRamByName(board([{ tag: 'maincpu', ranges: [{ start: 0x4000, end: 0x4fff, kind: 'ram' }] }])), false);
// A frame's dump is the ranges, then the items; an item is named as a divergence prints it.
assert.equal(ramBytesPerFrame([{ tag: 'maincpu', ranges: [[0, 0xff]] }], [{ device: 'ram', name: 'm_pointer', bytes: 0x1000 }]), 0x1100);
assert.equal(ramItemLabel({ device: 'ram', name: 'm_pointer', bytes: 1 }), 'ram/m_pointer');
assert.equal(ramItemLabel({ device: '', name: 'm_videoram_pg', bytes: 1, parts: 2 }), 'm_videoram_pg');
assert.equal(ramItemLabel({ device: '', name: 'videoram', share: true, bytes: 1 }), 'share videoram');
// oracle.lua's text keys every cached MAME run, so what only some runs need is a wrapper they alone name.
assert.equal(oracleScriptPath({}), luaScriptPath);
assert.equal(oracleScriptPath({ io: { watch: ['mcu'] } }), watchScriptPath);
assert.equal(oracleScriptPath({ ram: { items: [{}] }, io: { watch: ['mcu'] } }), itemsScriptPath);
assert.equal(oracleScriptPath({ ram: { items: [] } }), luaScriptPath, 'a plan with no items is the plain run, and keeps its cached MAME side');

console.log('oracle plan.spec: ok');

// A processor's tag is a device path: Venture's sound CPU is
// `soundbd:audiocpu`, and splitting at the first colon lost the CPU (#271).
assert.deepEqual(parseIoTap('maincpu:5103-51ff'), { tag: 'maincpu', lo: 0x5103, hi: 0x51ff, read: true, write: true });
assert.deepEqual(parseIoTap('soundbd:audiocpu:805-fff'), { tag: 'soundbd:audiocpu', lo: 0x805, hi: 0xfff, read: true, write: true });
assert.deepEqual(parseIoTap('soundbd:audiocpu:io:10-1f:w'), { tag: 'soundbd:audiocpu', space: 'io', lo: 0x10, hi: 0x1f, read: false, write: true });
assert.deepEqual(parseIoTap('maincpu:program:c000:r'), { tag: 'maincpu', lo: 0xc000, hi: 0xc000, read: true, write: false });
